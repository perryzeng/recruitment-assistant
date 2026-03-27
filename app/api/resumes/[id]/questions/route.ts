import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { db } from "../../../../../lib/db";

function isQuestionCategory(
  value: string,
): value is "TECHNICAL" | "MANAGEMENT" | "BEHAVIORAL" | "HR" {
  return ["TECHNICAL", "MANAGEMENT", "BEHAVIORAL", "HR"].includes(value);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const resume = await db.resume.findUnique({
    where: { id },
    select: {
      id: true,
      jobId: true,
      questions: {
        select: {
          sortOrder: true,
        },
        orderBy: {
          sortOrder: "desc",
        },
        take: 1,
      },
    },
  });

  if (!resume) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const body = (await request.json()) as {
    question?: string;
    category?: string;
    isResumeRelated?: boolean;
  };

  if (
    !body.question?.trim() ||
    !body.category ||
    !isQuestionCategory(body.category) ||
    typeof body.isResumeRelated !== "boolean"
  ) {
    return NextResponse.json({ error: "Invalid question payload" }, { status: 400 });
  }

  const nextSortOrder =
    resume.questions.reduce(
      (max, item) => Math.max(max, item.sortOrder),
      0,
    ) + 1;

  await db.interviewQuestion.create({
    data: {
      resumeId: resume.id,
      jobId: resume.jobId,
      question: body.question.trim(),
      category: body.category,
      isResumeRelated: body.isResumeRelated,
      sortOrder: nextSortOrder,
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
