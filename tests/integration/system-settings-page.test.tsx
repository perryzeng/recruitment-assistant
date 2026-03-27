import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

vi.mock("../../lib/system/get-system-settings-data", () => ({
  getSystemSettingsData: vi.fn(async () => ({
    summary: [
      { label: "运行环境", value: "production", tone: "blue" },
      { label: "认证地址", value: "已配置", tone: "green" },
      { label: "数据库连接", value: "已配置", tone: "green" },
      { label: "当前 Schema", value: "public", tone: "purple" },
    ],
    runtimeRows: [
      { label: "NEXTAUTH_URL", value: "https://jobs.example.com" },
      { label: "数据库主机", value: "localhost:5432 / recruitment" },
      { label: "连接参数", value: "sslmode=disable" },
      { label: "只读模式", value: "当前页面仅展示配置状态，不提供在线修改" },
    ],
    ruleRows: [
      { label: "角色体系", value: "管理员 / HR 经理 / 招聘专员 / 面试官" },
      { label: "待处理口径", value: "PENDING + SHORTLISTED + OFFER" },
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

import SystemSettingsPage from "../../app/(dashboard)/system/settings/page";
import { auth } from "../../auth";

describe("system settings page", () => {
  beforeEach(() => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "admin_1", role: "ADMIN" },
    } as Awaited<ReturnType<typeof auth>>);
  });

  it("renders readonly configuration details instead of a placeholder page", async () => {
    const html = renderToStaticMarkup(await SystemSettingsPage());

    expect(html).toContain("系统配置");
    expect(html).toContain("运行环境");
    expect(html).toContain("NEXTAUTH_URL");
    expect(html).toContain("角色体系");
    expect(html).toContain("只读");
    expect(html).not.toContain("功能建设中");
  });

  it("redirects hr managers away from the system settings page", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "hr_manager_1", role: "HR_MANAGER" },
    } as Awaited<ReturnType<typeof auth>>);

    await SystemSettingsPage();

    expect(redirect).toHaveBeenCalledWith("/jobs");
  });
});
