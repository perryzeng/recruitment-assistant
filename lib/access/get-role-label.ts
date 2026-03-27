import type { Role } from "@prisma/client";

export function getRoleLabel(role: Role) {
  switch (role) {
    case "ADMIN":
      return "管理员";
    case "HR_MANAGER":
      return "HR 经理";
    case "RECRUITER":
      return "招聘专员";
    case "INTERVIEWER":
      return "面试官";
  }
}
