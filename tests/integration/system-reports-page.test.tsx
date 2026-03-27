import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

vi.mock("../../lib/system/get-system-reports-data", () => ({
  getSystemReportsData: vi.fn(async () => ({
    stats: [
      { label: "在招岗位", value: "4", trend: "2 个岗位暂停或关闭", tone: "blue" },
      { label: "简历总数", value: "18", trend: "6 个状态分布已统计", tone: "green" },
      { label: "AI 面试总数", value: "7", trend: "近 7 天 3 场新增", tone: "orange" },
      { label: "后台用户总数", value: "9", trend: "4 类角色参与协作", tone: "purple" },
    ],
    resumeStatusRows: [
      { label: "待处理", value: "5" },
      { label: "一面中", value: "2" },
    ],
    jobStatusRows: [
      { label: "招募中", value: "4" },
      { label: "已暂停", value: "1" },
    ],
    roleRows: [
      { label: "管理员", value: "1" },
      { label: "招聘专员", value: "3" },
    ],
    recentActivityRows: [
      { dateLabel: "3/27", resumes: "2", interviews: "1" },
    ],
  })),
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

import SystemReportsPage from "../../app/(dashboard)/system/reports/page";
import { auth } from "../../auth";

describe("system reports page", () => {
  beforeEach(() => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "hr_manager_1", role: "HR_MANAGER" },
    } as Awaited<ReturnType<typeof auth>>);
  });

  it("renders real report sections instead of a placeholder page", async () => {
    const html = renderToStaticMarkup(await SystemReportsPage());

    expect(html).toContain("统计报表");
    expect(html).toContain("简历状态分布");
    expect(html).toContain("岗位状态分布");
    expect(html).toContain("角色分布");
    expect(html).toContain("近 7 天新增");
    expect(html).toContain("待处理");
    expect(html).not.toContain("功能建设中");
  });

  it("redirects recruiters away from the system reports page", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "recruiter_1", role: "RECRUITER" },
    } as Awaited<ReturnType<typeof auth>>);

    await SystemReportsPage();

    expect(redirect).toHaveBeenCalledWith("/jobs");
  });
});
