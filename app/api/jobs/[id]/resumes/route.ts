import { mkdir, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { db } from "../../../../../lib/db";
import { loadEnv } from "../../../../../lib/env";
import { evaluateResume } from "../../../../../lib/ai/evaluate-resume";
import {
  extractText,
  fileTypeFromName,
} from "../../../../../lib/resumes/extract-text";
import { extractCandidateName } from "../../../../../lib/resumes/extract-candidate-name";
import {
  buildResumeFilePath,
  buildResumeUploadDir,
} from "../../../../../lib/files/upload-path";
import { buildResumeFileHref } from "../../../../../lib/resumes/build-resume-file-href";
import {
  buildResumeFingerprint,
  findDuplicateResume,
} from "../../../../../lib/resumes/find-duplicate-resume";
import { withTimeout } from "../../../../../lib/utils/with-timeout";

const EXTRACTION_TIMEOUT_MS = 15_000;
const EVALUATION_TIMEOUT_MS = 15_000;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: jobId } = await params;
  const formData = await request.formData();
  const uploadRoot = loadEnv().UPLOAD_DIR;
  const uploadDir = buildResumeUploadDir(uploadRoot, jobId);
  const job = await db.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  await mkdir(uploadDir, { recursive: true });

  const files = formData.getAll("files");
  const fileInput = files.length > 0 ? files : [formData.get("file")];
  const uploadedFiles = fileInput.filter((item): item is File => item instanceof File);

  if (uploadedFiles.length === 0) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const createdResumeIds: string[] = [];
  const createdResumes: Array<{
    id: string;
    status: string;
    statusLabel: string;
    detailHref: string;
    fileHref: string;
  }> = [];

  for (const file of uploadedFiles) {
    const candidateName =
      String(formData.get("candidateName") ?? "")
        .trim()
        .replace(/\.[^.]+$/, "") ||
      file.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ").trim();
    const uploaderNote = String(formData.get("uploaderNote") ?? "").trim() || null;
    const fileType = fileTypeFromName(file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    const fingerprint = buildResumeFingerprint(buffer);
    const duplicateResume = await findDuplicateResume({
      uploadedFingerprint: fingerprint,
      existingResumes: await db.resume.findMany({
        where: {
          jobId,
          fileType,
        },
        select: {
          id: true,
          candidateName: true,
          filePath: true,
        },
      }),
    });

    if (duplicateResume) {
      return NextResponse.json(
        {
          error: `检测到重复简历：${duplicateResume.candidateName}`,
        },
        { status: 409 },
      );
    }

    const isTextFile = fileType === "PDF" || fileType === "DOCX";
    const initialStatus = isTextFile ? "EVALUATING" : "PENDING";
    const resume = await db.resume.create({
      data: {
        jobId,
        candidateName,
        filePath: "",
        fileType,
        uploadedById: session.user.id as string,
        uploaderNote,
        status: initialStatus,
      },
    });

    const filePath = buildResumeFilePath(uploadRoot, jobId, resume.id, file.name);
    await writeFile(filePath, buffer);

    let extractedText: string | null = null;
    let resolvedCandidateName = candidateName;

    if (isTextFile) {
      try {
        const extracted = await withTimeout(
          extractText(fileType, buffer),
          EXTRACTION_TIMEOUT_MS,
        );

        if (typeof extracted === "string" && extracted.trim()) {
          extractedText = extracted;
          resolvedCandidateName = extractCandidateName({
            fallbackName: candidateName,
            resumeText: extractedText,
          });
        }
      } catch (error) {
        console.error("resume text extraction failed", {
          resumeId: resume.id,
          fileType,
          error,
        });
      }
    }

    const updatedResume = await db.resume.update({
      where: { id: resume.id },
      data: {
        candidateName: resolvedCandidateName,
        filePath,
        extractedText,
        ocrProcessed: Boolean(extractedText),
        status: extractedText ? "EVALUATING" : "PENDING",
      },
    });

    if (updatedResume.extractedText) {
      const evaluation = await withTimeout(
        evaluateResume({
          jobRequirements: job.requirements,
          resumeText: updatedResume.extractedText,
        }),
        EVALUATION_TIMEOUT_MS,
      );

      if (evaluation) {
        await db.resume.update({
          where: { id: resume.id },
          data: {
            matchScore: evaluation.matchScore,
            aiSummary: evaluation.summary,
            aiPros: evaluation.pros,
            aiCons: evaluation.cons,
            interviewQuestions: evaluation.interviewQuestions.map((item) => item.question),
            status: "SHORTLISTED",
          },
        });

        await db.interviewQuestion.createMany({
          data: evaluation.interviewQuestions.map((question, index) => ({
            resumeId: resume.id,
            jobId,
            question: question.question,
            answer: question.answer,
            category: question.category,
            isResumeRelated: question.isResumeRelated,
            sortOrder: index + 1,
          })),
        });
      }
    }

    createdResumeIds.push(resume.id);
    createdResumes.push({
      id: resume.id,
      status: updatedResume.extractedText ? "SHORTLISTED" : updatedResume.status,
      statusLabel: updatedResume.extractedText ? "待面试" : updatedResume.status === "PENDING" ? "待筛选" : "AI 评估中",
      detailHref: `/jobs/${jobId}/resumes/${resume.id}`,
      fileHref: buildResumeFileHref(resume.id),
    });
  }

  return NextResponse.json({ resumeIds: createdResumeIds, createdResumes }, { status: 201 });
}
