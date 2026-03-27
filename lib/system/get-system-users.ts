import { db } from "../db";

type SystemUserRow = {
  id: string;
  name: string;
  email: string;
  roleLabel: string;
  statusLabel: string;
  statusTone: "green" | "slate";
  lastLoginLabel: string;
  nextStatus: "ACTIVE" | "DISABLED";
  nextStatusLabel: string;
};

function getRoleLabel(role: "ADMIN" | "HR_MANAGER" | "RECRUITER" | "INTERVIEWER") {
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

function formatLastLoginLabel(value: Date | null) {
  if (!value) {
    return "从未登录";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

export async function getSystemUsers() {
  const users = await db.user.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      lastLoginAt: true,
    },
  });

  return {
    summary: {
      total: users.length,
      active: users.filter((user) => user.status === "ACTIVE").length,
      disabled: users.filter((user) => user.status === "DISABLED").length,
    },
    users: users.map<SystemUserRow>((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      roleLabel: getRoleLabel(user.role),
      statusLabel: user.status === "ACTIVE" ? "启用中" : "已禁用",
      statusTone: user.status === "ACTIVE" ? "green" : "slate",
      lastLoginLabel: formatLastLoginLabel(user.lastLoginAt),
      nextStatus: user.status === "ACTIVE" ? "DISABLED" : "ACTIVE",
      nextStatusLabel: user.status === "ACTIVE" ? "禁用" : "启用",
    })),
  };
}
