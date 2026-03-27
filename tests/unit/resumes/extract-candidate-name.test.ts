import { describe, expect, it } from "vitest";
import { extractCandidateName } from "../../../lib/resumes/extract-candidate-name";

describe("extractCandidateName", () => {
  it("extracts a chinese name from the top of the resume text", () => {
    expect(
      extractCandidateName({
        fallbackName: "resume-2026",
        resumeText: `陈志远
前端工程师
8年工作经验
手机 13800138000`,
      }),
    ).toBe("陈志远");
  });

  it("falls back when the leading lines are not a plausible name", () => {
    expect(
      extractCandidateName({
        fallbackName: "赵一鸣",
        resumeText: `高级前端工程师简历
React / TypeScript / Node.js
期望城市：上海`,
      }),
    ).toBe("赵一鸣");
  });

  it("does not mistake section headings for a candidate name", () => {
    expect(
      extractCandidateName({
        fallbackName: "赵一鸣",
        resumeText: `近期荣誉
工作经历
产品规划与项目推进`,
      }),
    ).toBe("赵一鸣");
  });
});
