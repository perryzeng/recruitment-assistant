import { describe, expect, it } from "vitest";
import { canManageJobs, canReviewResume } from "../../../lib/access/roles";

describe("role permissions", () => {
  it("allows HR managers to manage jobs", () => {
    expect(canManageJobs("HR_MANAGER")).toBe(true);
    expect(canManageJobs("RECRUITER")).toBe(false);
  });

  it("allows all review roles to review resumes", () => {
    expect(canReviewResume("INTERVIEWER")).toBe(true);
    expect(canReviewResume("ADMIN")).toBe(true);
    expect(canReviewResume("HR_MANAGER")).toBe(true);
    expect(canReviewResume("RECRUITER")).toBe(true);
  });
});
