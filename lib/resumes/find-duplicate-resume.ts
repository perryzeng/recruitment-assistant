import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

type ExistingResumeFile = {
  id: string;
  candidateName: string;
  filePath: string;
};

export function buildResumeFingerprint(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

export async function findDuplicateResume({
  uploadedFingerprint,
  existingResumes,
}: {
  uploadedFingerprint: string;
  existingResumes: ExistingResumeFile[];
}): Promise<ExistingResumeFile | null> {
  for (const resume of existingResumes) {
    if (!resume.filePath) {
      continue;
    }

    try {
      const currentBuffer = await readFile(resume.filePath);

      if (buildResumeFingerprint(currentBuffer) === uploadedFingerprint) {
        return resume;
      }
    } catch {
      continue;
    }
  }

  return null;
}
