import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import {
  buildResumeFingerprint,
  findDuplicateResume,
} from "../../../lib/resumes/find-duplicate-resume";

describe("findDuplicateResume", () => {
  it("returns an existing resume when the uploaded file content matches", async () => {
    const dir = join(tmpdir(), `resume-dedup-${Date.now()}`);
    await mkdir(dir, { recursive: true });
    const duplicateFilePath = join(dir, "duplicate.pdf");
    await writeFile(duplicateFilePath, Buffer.from("same-file"));

    const duplicate = await findDuplicateResume({
      uploadedFingerprint: buildResumeFingerprint(Buffer.from("same-file")),
      existingResumes: [
        { id: "resume_1", candidateName: "陈志远", filePath: duplicateFilePath },
      ],
    });

    expect(duplicate?.id).toBe("resume_1");
  });

  it("ignores resumes without a file path or with different content", async () => {
    const dir = join(tmpdir(), `resume-dedup-${Date.now()}-2`);
    await mkdir(dir, { recursive: true });
    const otherFilePath = join(dir, "other.pdf");
    await writeFile(otherFilePath, Buffer.from("other-file"));

    const duplicate = await findDuplicateResume({
      uploadedFingerprint: buildResumeFingerprint(Buffer.from("same-file")),
      existingResumes: [
        { id: "resume_1", candidateName: "陈志远", filePath: "" },
        { id: "resume_2", candidateName: "王芳", filePath: otherFilePath },
      ],
    });

    expect(duplicate).toBeNull();
  });
});
