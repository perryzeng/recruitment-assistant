import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { db } from "../../../../../lib/db";

function getContentType(filePath: string, fileType: string) {
  if (fileType === "PDF") {
    return "application/pdf";
  }

  if (fileType === "DOCX") {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }

  const extension = path.extname(filePath).toLowerCase();

  if (extension === ".jpg" || extension === ".jpeg") {
    return "image/jpeg";
  }

  if (extension === ".png") {
    return "image/png";
  }

  return "application/octet-stream";
}

export async function GET(
  _: Request,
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
      filePath: true,
      fileType: true,
    },
  });

  if (!resume?.filePath) {
    return NextResponse.json({ error: "Resume file not found" }, { status: 404 });
  }

  try {
    const fileBuffer = await readFile(resume.filePath);
    const fileName = path.basename(resume.filePath);

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": getContentType(resume.filePath, resume.fileType),
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Resume file not found" }, { status: 404 });
  }
}
