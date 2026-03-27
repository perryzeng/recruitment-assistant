import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { db } from "../../../../../lib/db";
import { buildSalaryReviewContent } from "../../../../../lib/hr/salary-review";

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
    currentSalary?: string;
    expectedSalary?: string;
    proposedOffer?: string;
    decision?: string;
    summary?: string;
  };

  if (
    !body.currentSalary?.trim() ||
    !body.expectedSalary?.trim() ||
    !body.proposedOffer?.trim() ||
    !body.decision?.trim() ||
    !body.summary?.trim()
  ) {
    return NextResponse.json({ error: "Invalid salary review payload" }, { status: 400 });
  }

  await db.resumeNote.create({
    data: {
      resumeId: resume.id,
      authorId: session.user.id,
      stage: "人资评价",
      content: buildSalaryReviewContent({
        currentSalary: body.currentSalary.trim(),
        expectedSalary: body.expectedSalary.trim(),
        proposedOffer: body.proposedOffer.trim(),
        decision: body.decision.trim(),
        summary: body.summary.trim(),
      }),
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
