import { describe, expect, it } from "vitest";
import {
  canAccessSystemOverview,
  canManageSystemUsers,
  canViewRecruitmentReports,
  canViewSystemReports,
} from "../../../lib/access/roles";

describe("system management role permissions", () => {
  it("allows the expected roles to access system overview", () => {
    expect(canAccessSystemOverview("ADMIN")).toBe(true);
    expect(canAccessSystemOverview("HR_MANAGER")).toBe(true);
    expect(canAccessSystemOverview("RECRUITER")).toBe(false);
    expect(canAccessSystemOverview("INTERVIEWER")).toBe(false);
  });

  it("allows only admins to manage system users", () => {
    expect(canManageSystemUsers("ADMIN")).toBe(true);
    expect(canManageSystemUsers("HR_MANAGER")).toBe(false);
    expect(canManageSystemUsers("RECRUITER")).toBe(false);
    expect(canManageSystemUsers("INTERVIEWER")).toBe(false);
  });

  it("allows hr managers to view system reports", () => {
    expect(canViewSystemReports("ADMIN")).toBe(true);
    expect(canViewSystemReports("HR_MANAGER")).toBe(true);
    expect(canViewSystemReports("RECRUITER")).toBe(false);
    expect(canViewSystemReports("INTERVIEWER")).toBe(false);
  });

  it("allows recruiters to view recruitment reports", () => {
    expect(canViewRecruitmentReports("ADMIN")).toBe(true);
    expect(canViewRecruitmentReports("HR_MANAGER")).toBe(true);
    expect(canViewRecruitmentReports("RECRUITER")).toBe(true);
    expect(canViewRecruitmentReports("INTERVIEWER")).toBe(false);
  });
});
