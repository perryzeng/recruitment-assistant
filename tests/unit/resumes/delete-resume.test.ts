import { describe, expect, it, vi } from "vitest";

vi.mock("../../../lib/db", () => ({
  db: {
    $transaction: vi.fn(async (callback) =>
      callback({
        interviewQuestion: { deleteMany: vi.fn() },
        aiInterview: { deleteMany: vi.fn() },
        resumeNote: { deleteMany: vi.fn() },
        resume: { delete: vi.fn() },
      }),
    ),
  },
}));

vi.mock("node:fs/promises", () => ({
  rm: vi.fn(),
}));

import { removeResume } from "../../../lib/resumes/remove-resume";
import { rm } from "node:fs/promises";

describe("removeResume", () => {
  it("removes resume relations and the uploaded file when a file path exists", async () => {
    await removeResume({
      id: "resume_1",
      filePath: "/tmp/resume.pdf",
    });

    expect(rm).toHaveBeenCalledWith("/tmp/resume.pdf", { force: true });
  });
});
