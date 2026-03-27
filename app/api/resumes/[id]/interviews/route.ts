import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../../lib/db";

export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const resume = await db.resume.findUnique({
    where: { id },
    include: {
      interviews: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!resume) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const existing = resume.interviews[0];

  if (existing) {
    return NextResponse.json({ token: existing.token }, { status: 200 });
  }

  const token = `interview_${randomUUID().slice(0, 8)}`;
  await db.aiInterview.create({
    data: {
      resumeId: resume.id,
      token,
      status: "PENDING",
    },
  });

  return NextResponse.json({ token }, { status: 201 });
}
