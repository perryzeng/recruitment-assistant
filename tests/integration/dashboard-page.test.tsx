import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

vi.mock("../../lib/system/get-system-overview-data", () => ({
  getSystemOverviewData: vi.fn(),
}));

vi.mock("../../auth", () => ({
  auth: vi.fn(),
}));

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");

  return {
    ...actual,
    redirect: vi.fn(),
  };
});

import DashboardPage from "../../app/(dashboard)/dashboard/page";
import { auth } from "../../auth";
import { getSystemOverviewData } from "../../lib/system/get-system-overview-data";

describe("dashboard page", () => {
  beforeEach(() => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "admin_1", role: "ADMIN" },
    } as Awaited<ReturnType<typeof auth>>);
    vi.mocked(getSystemOverviewData).mockResolvedValue({
      stats: [
        { label: "后台用户总数", value: "12", trend: "覆盖 4 个角色", tone: "blue" },
        { label: "启用账号数", value: "10", trend: "2 个账号停用", tone: "green" },
        { label: "业务部门数", value: "3", trend: "支撑招聘协作", tone: "orange" },
        { label: "进行中面试", value: "4", trend: "4 场待跟进", tone: "purple" },
      ],
      recruitmentTrends: [
        {
          href: "/business-overview",
          label: "招聘经营概览",
          description: "统一查看岗位、候选人与面试推进情况",
          metric: "岗位 6 · 简历 18 · 面试 4",
        },
        {
          href: "/jobs",
          label: "在招岗位",
          description: "当前开放岗位与所属部门",
          metric: "6 个岗位",
        },
      ],
      recentAccountChanges: [
        {
          id: "audit_1",
          actorName: "系统管理员",
          targetName: "李晓彤",
          targetStatusLabel: "启用中",
          actionLabel: "启用账号",
          detail: "恢复招聘经理权限",
          createdAtLabel: "10 分钟前",
        },
      ],
    });
  });

  it("renders system governance metrics and recent account changes", async () => {
    const html = renderToStaticMarkup(await DashboardPage());

    expect(html).toContain("系统总览");
    expect(html).toContain("后台用户总数");
    expect(html).toContain("启用账号数");
    expect(html).toContain("招聘经营趋势");
    expect(html).toContain("最近账号变更");
    expect(html).toContain("/business-overview");
    expect(html).toContain("李晓彤");
    expect(html).not.toContain("岗位列表");
  });

  it("redirects recruiters away from the system overview page", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "recruiter_1", role: "RECRUITER" },
    } as Awaited<ReturnType<typeof auth>>);

    await DashboardPage();

    expect(redirect).toHaveBeenCalledWith("/jobs");
  });
});
