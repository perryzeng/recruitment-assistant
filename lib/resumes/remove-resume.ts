import { rm } from "node:fs/promises";
import { db } from "../db";

export async function removeResume({
  id,
  filePath,
}: {
  id: string;
  filePath: string | null;
}) {
  await db.$transaction(async (tx) => {
    await tx.interviewQuestion.deleteMany({
      where: { resumeId: id },
    });
    await tx.aiInterview.deleteMany({
      where: { resumeId: id },
    });
    await tx.resumeNote.deleteMany({
      where: { resumeId: id },
    });
    await tx.resume.delete({
      where: { id },
    });
  });

  if (filePath) {
    await rm(filePath, { force: true });
  }
}
