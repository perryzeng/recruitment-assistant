import { describe, expect, it } from "vitest";
import {
  buildSalaryReviewContent,
  parseSalaryReviewContent,
} from "../../../lib/hr/salary-review";

describe("salary review helpers", () => {
  it("builds and parses hr review content consistently", () => {
    const content = buildSalaryReviewContent({
      currentSalary: "28K",
      expectedSalary: "35K",
      proposedOffer: "31K",
      decision: "发放 Offer",
      summary: "候选人方向清晰，建议先按 31K 推进。",
    });

    expect(parseSalaryReviewContent(content)).toEqual({
      currentSalary: "28K",
      expectedSalary: "35K",
      proposedOffer: "31K",
      decision: "发放 Offer",
      summary: "候选人方向清晰，建议先按 31K 推进。",
    });
  });
});
