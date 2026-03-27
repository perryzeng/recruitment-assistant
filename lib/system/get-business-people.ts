import { db } from "../db";

type BusinessPersonRecord = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "HR_MANAGER" | "RECRUITER" | "INTERVIEWER";
  status: "ACTIVE" | "DISABLED";
  lastLoginAt: Date | null;
  department: {
    name: string;
  } | null;
};

type BusinessPersonView = {
  id: string;
  name: string;
  email: string;
  roleLabel: string;
  departmentLabel: string;
  statusLabel: string;
  statusTone: "green" | "slate";
  lastLoginLabel: string;
};

function getRoleLabel(role: BusinessPersonRecord["role"]) {
  switch (role) {
    case "HR_MANAGER":
      return "HR 经理";
    case "RECRUITER":
      return "招聘专员";
    case "INTERVIEWER":
      return "面试官";
    default:
      return "管理员";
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

export function buildBusinessPeopleView(records: BusinessPersonRecord[]) {
  const filtered = records.filter((item) =>
    ["HR_MANAGER", "RECRUITER", "INTERVIEWER"].includes(item.role),
  );

  return {
    summary: {
      total: filtered.length,
      hrManagers: filtered.filter((item) => item.role === "HR_MANAGER").length,
      recruiters: filtered.filter((item) => item.role === "RECRUITER").length,
      interviewers: filtered.filter((item) => item.role === "INTERVIEWER").length,
    },
    people: filtered.map<BusinessPersonView>((item) => ({
      id: item.id,
      name: item.name,
      email: item.email,
      roleLabel: getRoleLabel(item.role),
      departmentLabel: item.department?.name ?? "未分配部门",
      statusLabel: item.status === "ACTIVE" ? "启用中" : "已禁用",
      statusTone: item.status === "ACTIVE" ? "green" : "slate",
      lastLoginLabel: formatLastLoginLabel(item.lastLoginAt),
    })),
  };
}

export async function getBusinessPeople() {
  const users = await db.user.findMany({
    where: {
      role: {
        in: ["HR_MANAGER", "RECRUITER", "INTERVIEWER"],
      },
    },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      lastLoginAt: true,
      department: {
        select: {
          name: true,
        },
      },
    },
  });

  return buildBusinessPeopleView(users);
}
