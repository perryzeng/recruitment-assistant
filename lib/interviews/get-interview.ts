import type { Prisma } from "@prisma/client";
import { db } from "../db";

export type InterviewReportData = {
  overallScore: number;
  recommendation: string;
  dimensionScores: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  anomalies: string[];
};

export type InterviewQuestionData = {
  id: string;
  question: string;
  answer: string | null;
  category: string;
  isResumeRelated: boolean;
  relatedResumeExcerpt: string | null;
  sortOrder: number;
};

export type InterviewNoteData = {
  id: string;
  authorName: string;
  content: string;
  stage: string;
  createdAt: string;
};

export type InterviewViewModel = {
  identifier: string;
  interview: {
    id: string;
    token: string;
    status: string;
    startedAt: string | null;
    completedAt: string | null;
    tabSwitchCount: number;
    recommendation: string | null;
  };
  resume: {
    id: string;
    candidateName: string;
    fileType: string;
    matchScore: number | null;
    aiSummary: string | null;
    aiPros: string[];
    aiCons: string[];
    status: string;
    uploadedAt: string;
    assignedToName: string | null;
    interviewerName: string | null;
  };
  job: {
    id: string;
    title: string;
    departmentName: string;
    description: string;
    requirements: string;
  };
  questions: InterviewQuestionData[];
  notes: InterviewNoteData[];
  report: InterviewReportData | null;
};

function toStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toNumberRecord(value: Prisma.JsonValue | null | undefined) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).flatMap(([key, entry]) => {
      const parsed = typeof entry === "number" ? entry : Number(entry);

      return Number.isFinite(parsed) ? [[key, parsed]] : [];
    }),
  ) as Record<string, number>;
}

export function normalizeInterviewReport(
  value: Prisma.JsonValue | null | undefined,
) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, Prisma.JsonValue>;

  return {
    overallScore:
      typeof record.overallScore === "number" ? record.overallScore : 0,
    recommendation:
      typeof record.recommendation === "string"
        ? record.recommendation
        : "HOLD",
    dimensionScores: toNumberRecord(record.dimensionScores),
    strengths: toStringArray(record.strengths),
    weaknesses: toStringArray(record.weaknesses),
    anomalies: toStringArray(record.anomalies),
  };
}

export function buildInterviewLookupCandidates(identifier: string) {
  const value = identifier.trim();

  if (!value) {
    return [];
  }

  const candidates = new Set<string>([value]);

  if (value.endsWith("_token")) {
    candidates.add(value.slice(0, -"_token".length));
  } else {
    candidates.add(`${value}_token`);
  }

  return Array.from(candidates);
}

export async function loadInterviewViewModel(identifier: string) {
  const candidates = buildInterviewLookupCandidates(identifier);

  if (candidates.length === 0) {
    return null;
  }

  const interview = await db.aiInterview.findFirst({
    where: {
      OR: [
        { token: { in: candidates } },
        { id: { in: candidates } },
      ],
    },
    include: {
      resume: {
        include: {
          job: {
            include: {
              department: true,
            },
          },
          assignedTo: true,
          interviewer: true,
          questions: {
            orderBy: { sortOrder: "asc" },
          },
          notes: {
            include: { author: true },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  if (!interview) {
    return null;
  }

  const questionSource = interview.resume.questions.length
    ? interview.resume.questions
    : [];

  return {
    identifier,
    interview: {
      id: interview.id,
      token: interview.token,
      status: interview.status,
      startedAt: interview.startedAt?.toISOString() ?? null,
      completedAt: interview.completedAt?.toISOString() ?? null,
      tabSwitchCount: interview.tabSwitchCount,
      recommendation: interview.recommendation ?? null,
    },
    resume: {
      id: interview.resume.id,
      candidateName: interview.resume.candidateName,
      fileType: interview.resume.fileType,
      matchScore: interview.resume.matchScore,
      aiSummary: interview.resume.aiSummary,
      aiPros: toStringArray(interview.resume.aiPros),
      aiCons: toStringArray(interview.resume.aiCons),
      status: interview.resume.status,
      uploadedAt: interview.resume.uploadedAt.toISOString(),
      assignedToName: interview.resume.assignedTo?.name ?? null,
      interviewerName: interview.resume.interviewer?.name ?? null,
    },
    job: {
      id: interview.resume.job.id,
      title: interview.resume.job.title,
      departmentName: interview.resume.job.department.name,
      description: interview.resume.job.description,
      requirements: interview.resume.job.requirements,
    },
    questions: questionSource.map((question) => ({
      id: question.id,
      question: question.question,
      answer: question.answer,
      category: question.category,
      isResumeRelated: question.isResumeRelated,
      relatedResumeExcerpt: question.relatedResumeExcerpt,
      sortOrder: question.sortOrder,
    })),
    notes: interview.resume.notes.map((note) => ({
      id: note.id,
      authorName: note.author.name,
      content: note.content,
      stage: note.stage,
      createdAt: note.createdAt.toISOString(),
    })),
    report: normalizeInterviewReport(interview.report),
  } satisfies InterviewViewModel;
}
