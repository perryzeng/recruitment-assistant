import { describe, expect, it } from "vitest";
import {
  buildInterviewLookupCandidates,
  normalizeInterviewReport,
} from "../../../lib/interviews/get-interview";

describe("buildInterviewLookupCandidates", () => {
  it("supports token and alias lookups", () => {
    expect(buildInterviewLookupCandidates("interview_demo")).toEqual([
      "interview_demo",
      "interview_demo_token",
    ]);

    expect(buildInterviewLookupCandidates("interview_demo_token")).toEqual([
      "interview_demo_token",
      "interview_demo",
    ]);
  });
});

describe("normalizeInterviewReport", () => {
  it("normalizes interview report json into typed data", () => {
    expect(
      normalizeInterviewReport({
        overallScore: 82,
        recommendation: "PROCEED",
        dimensionScores: {
          technical: 88,
          communication: "72",
        },
        strengths: ["架构思路清晰", "性能优化经验扎实"],
        weaknesses: ["沟通稍显紧张"],
        anomalies: ["切屏 1 次"],
      }),
    ).toEqual({
      overallScore: 82,
      recommendation: "PROCEED",
      dimensionScores: {
        technical: 88,
        communication: 72,
      },
      strengths: ["架构思路清晰", "性能优化经验扎实"],
      weaknesses: ["沟通稍显紧张"],
      anomalies: ["切屏 1 次"],
    });
  });
});
