import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { db } from "../../../../../lib/db";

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
    stage?: string;
    content?: string;
  };

  if (!body.stage?.trim() || !body.content?.trim()) {
    return NextResponse.json({ error: "Invalid note payload" }, { status: 400 });
  }

  await db.resumeNote.create({
    data: {
      resumeId: resume.id,
      authorId: session.user.id,
      stage: body.stage.trim(),
      content: body.content.trim(),
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
