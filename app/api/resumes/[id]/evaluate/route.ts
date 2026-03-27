import { NextResponse } from "next/server";
import { db } from "../../../../../lib/db";
import { evaluateResume } from "../../../../../lib/ai/evaluate-resume";

export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const resume = await db.resume.findUnique({
    where: { id },
    include: { job: true },
  });

  if (!resume?.extractedText) {
    return NextResponse.json(
      { error: "Resume text not available" },
      { status: 400 },
    );
  }

  const evaluation = await evaluateResume({
    jobRequirements: resume.job.requirements,
    resumeText: resume.extractedText,
  });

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

  await db.interviewQuestion.deleteMany({
    where: { resumeId: resume.id },
  });

  if (evaluation.interviewQuestions.length > 0) {
    await db.interviewQuestion.createMany({
      data: evaluation.interviewQuestions.map((question, index) => ({
        resumeId: resume.id,
        jobId: resume.jobId,
        question: question.question,
        answer: question.answer,
        category: question.category,
        isResumeRelated: question.isResumeRelated,
        sortOrder: index + 1,
      })),
    });
  }

  return NextResponse.json(evaluation);
}
