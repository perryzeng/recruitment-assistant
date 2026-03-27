import type { Role } from "@prisma/client";

export function canManageJobs(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER";
}

export function canReviewResume(role: Role) {
  return (
    role === "ADMIN" ||
    role === "HR_MANAGER" ||
    role === "RECRUITER" ||
    role === "INTERVIEWER"
  );
}

export function canAccessSystemOverview(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER";
}

export function canManageSystemUsers(role: Role) {
  return role === "ADMIN";
}

export function canViewSystemReports(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER";
}

export function canViewRecruitmentReports(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER" || role === "RECRUITER";
}
