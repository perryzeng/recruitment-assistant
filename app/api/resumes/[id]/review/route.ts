import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { db } from "../../../../../lib/db";

function buildReviewContent(input: {
  overallScore: number;
  recommendation: string;
  strengths: string;
  risks: string;
  summary: string;
}) {
  return [
    `综合评分：${input.overallScore}/5`,
    `建议结论：${input.recommendation}`,
    `亮点：${input.strengths}`,
    `风险：${input.risks}`,
    `总结：${input.summary}`,
  ].join("\n");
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
    select: { id: true },
  });

  if (!resume) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const body = (await request.json()) as {
    overallScore?: number;
    recommendation?: string;
    strengths?: string;
    risks?: string;
    summary?: string;
  };

  if (
    typeof body.overallScore !== "number" ||
    !body.recommendation?.trim() ||
    !body.strengths?.trim() ||
    !body.risks?.trim() ||
    !body.summary?.trim()
  ) {
    return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
  }

  await db.resumeNote.create({
    data: {
      resumeId: resume.id,
      authorId: session.user.id,
      stage: "面试评价",
      content: buildReviewContent({
        overallScore: body.overallScore,
        recommendation: body.recommendation.trim(),
        strengths: body.strengths.trim(),
        risks: body.risks.trim(),
        summary: body.summary.trim(),
      }),
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
