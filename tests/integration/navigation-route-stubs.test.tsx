import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../lib/system/get-business-overview-data", () => ({
  getBusinessOverviewData: vi.fn(async () => ({
    stats: [{ label: "在招岗位", value: "4", tone: "blue" }],
    recruitmentLinks: [{ href: "/jobs", label: "岗位管理", description: "查看岗位列表" }],
    systemLinks: [{ href: "/system/users", label: "后台用户", description: "查看后台账号" }],
  })),
}));

vi.mock("../../lib/system/get-system-users", () => ({
  getSystemUsers: vi.fn(async () => ({
    summary: { total: 1, active: 1, disabled: 0 },
    users: [
      {
        id: "user_1",
        name: "系统管理员",
        email: "admin@example.com",
        statusTone: "green",
        statusLabel: "启用中",
        roleLabel: "管理员",
        lastLoginLabel: "今天",
        nextStatus: "DISABLED",
        nextStatusLabel: "禁用",
      },
    ],
  })),
}));

vi.mock("../../lib/system/get-business-people", () => ({
  getBusinessPeople: vi.fn(async () => ({
    summary: { total: 1, hrManagers: 1, recruiters: 0, interviewers: 0 },
    people: [
      {
        id: "user_hr_1",
        name: "张晓明",
        email: "hr@example.com",
        roleLabel: "HR 经理",
        departmentLabel: "技术部",
        statusLabel: "启用中",
        statusTone: "green",
        lastLoginLabel: "今天",
      },
    ],
  })),
}));

vi.mock("../../lib/system/get-system-reports-data", () => ({
  getSystemReportsData: vi.fn(async () => ({
    stats: [{ label: "在招岗位", value: "4", trend: "1 个岗位暂停或关闭", tone: "blue" }],
    resumeStatusRows: [{ label: "待处理", value: "2" }],
    jobStatusRows: [{ label: "招募中", value: "4" }],
    roleRows: [{ label: "管理员", value: "1" }],
    recentActivityRows: [{ dateLabel: "3/27", resumes: "2", interviews: "1" }],
  })),
}));

vi.mock("../../lib/system/get-system-settings-data", () => ({
  getSystemSettingsData: vi.fn(async () => ({
    summary: [{ label: "运行环境", value: "test", tone: "blue" }],
    runtimeRows: [{ label: "NEXTAUTH_URL", value: "http://127.0.0.1:3000" }],
    ruleRows: [{ label: "角色体系", value: "管理员 / HR 经理 / 招聘专员 / 面试官" }],
  })),
}));

vi.mock("../../components/system/system-user-status-button", () => ({
  SystemUserStatusButton: ({ nextStatusLabel }: { nextStatusLabel: string }) => nextStatusLabel,
}));

vi.mock("../../auth", () => ({
  auth: vi.fn(async () => ({
    user: { id: "admin_1", role: "ADMIN" },
  })),
}));

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");

  return {
    ...actual,
    redirect: vi.fn(),
  };
});

import BusinessOverviewPage from "../../app/(dashboard)/business-overview/page";
import SystemPeoplePage from "../../app/(dashboard)/system/people/page";
import SystemReportsPage from "../../app/(dashboard)/system/reports/page";
import SystemRolesPage from "../../app/(dashboard)/system/roles/page";
import SystemSettingsPage from "../../app/(dashboard)/system/settings/page";
import SystemUsersPage from "../../app/(dashboard)/system/users/page";

describe("navigation route stubs", () => {
  it("renders pages for the new Task 3 destinations", async () => {
    const html = [
      renderToStaticMarkup(await BusinessOverviewPage()),
      renderToStaticMarkup(await SystemUsersPage()),
      renderToStaticMarkup(await SystemPeoplePage()),
      renderToStaticMarkup(await SystemRolesPage()),
      renderToStaticMarkup(await SystemReportsPage()),
      renderToStaticMarkup(await SystemSettingsPage()),
    ].join("");

    expect(html).toContain("业务概览");
    expect(html).toContain("后台用户");
    expect(html).toContain("业务人员");
    expect(html).toContain("角色权限");
    expect(html).toContain("统计报表");
    expect(html).toContain("系统配置");
    expect(html).toContain("/system/users");
    expect(html).toContain("张晓明");
  });
});
