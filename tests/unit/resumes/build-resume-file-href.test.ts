import { describe, expect, it } from "vitest";
import { buildResumeFileHref } from "../../../lib/resumes/build-resume-file-href";

describe("buildResumeFileHref", () => {
  it("builds an app-served href instead of exposing the local filesystem path", () => {
    expect(buildResumeFileHref("resume_chen_zhiyuan")).toBe(
      "/api/resumes/resume_chen_zhiyuan/file",
    );
  });
});
