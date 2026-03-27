import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn(() => "/dashboard"),
}));

vi.mock("../../lib/navigation/get-sidebar-data", () => ({
  getSidebarData: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname,
}));

import { AppShell } from "../../components/app/app-shell";
import { getSidebarData } from "../../lib/navigation/get-sidebar-data";

describe("AppShell", () => {
  beforeEach(() => {
    vi.mocked(getSidebarData).mockResolvedValue({
      sections: [
        {
          title: "招聘业务",
          items: [
            { label: "业务概览", href: "/business-overview", icon: "📈", badge: null },
            { label: "岗位管理", href: "/jobs", icon: "💼", badge: "3" },
            { label: "候选人管理", href: "/candidates", icon: "👥", badge: "7" },
            { label: "面试日程", href: "/schedule", icon: "📅", badge: "2" },
          ],
        },
        {
          title: "系统管理",
          items: [
            { label: "系统总览", href: "/dashboard", icon: "🛠", badge: null },
            { label: "后台用户", href: "/system/users", icon: "🧑", badge: "8" },
            { label: "业务人员", href: "/system/people", icon: "🤝", badge: null },
            { label: "角色权限", href: "/system/roles", icon: "🔐", badge: null },
            { label: "统计报表", href: "/system/reports", icon: "📊", badge: null },
            { label: "系统配置", href: "/system/settings", icon: "⚙️", badge: null },
          ],
        },
      ],
      user: {
        name: "系统管理员",
        roleLabel: "管理员",
      },
    });
  });

  it("renders separate recruitment and system management sections with module links", async () => {
    usePathname.mockReturnValue("/dashboard");

    const element = await AppShell({
      children: createElement("div", null, "content"),
      currentUser: {
        name: "系统管理员",
        email: "admin@example.com",
        role: "ADMIN",
      },
    });
    const html = renderToStaticMarkup(element);

    expect(html).toContain("招聘助手");
    expect(html).toContain("招聘业务");
    expect(html).toContain("系统管理");
    expect(html).toContain("业务概览");
    expect(html).toContain("岗位管理");
    expect(html).toContain("候选人管理");
    expect(html).toContain("面试日程");
    expect(html).toContain("系统总览");
    expect(html).toContain("后台用户");
    expect(html).toContain("业务人员");
    expect(html).toContain("角色权限");
    expect(html).toContain("统计报表");
    expect(html).toContain("系统配置");
    expect(html).toContain(">3<");
    expect(html).toContain(">7<");
    expect(html).toContain(">2<");
    expect(html).toContain(">8<");
    expect(html).not.toContain(">18<");
    expect(html).toContain("/business-overview");
    expect(html).toContain("/schedule");
    expect(html).toContain("/system/settings");
    expect(html).toContain("搜索岗位名称 / 部门");
    expect(html).toContain("招聘业务 + 系统管理一体化后台");
    expect(html).toContain("查看后台模块");
    expect(html).toContain("退出登录");
    expect(html).toContain("系统管理员");
    expect(html).toContain("管理员");
    expect(html).not.toContain("张晓明");
    expect(html).not.toContain("HR 经理");
  });

  it("uses the active pathname to render the correct topbar title", async () => {
    const routeTitles = [
      ["/dashboard", "系统总览"],
      ["/business-overview", "业务概览"],
      ["/jobs", "岗位管理"],
      ["/candidates", "候选人管理"],
      ["/schedule", "面试日程"],
      ["/system/users", "后台用户"],
      ["/system/people", "业务人员"],
      ["/system/roles", "角色权限"],
      ["/system/reports", "统计报表"],
      ["/system/settings", "系统配置"],
    ] as const;

    for (const [pathname, title] of routeTitles) {
      usePathname.mockReturnValue(pathname);

      const element = await AppShell({
        children: createElement("div", null, pathname),
        currentUser: {
          name: "系统管理员",
          email: "admin@example.com",
          role: "ADMIN",
        },
      });
      const html = renderToStaticMarkup(element);

      expect(html).toContain(`<div class="topbar-title">${title}</div>`);
    }
  });

  it("does not render the system management section when the sidebar data omits it", async () => {
    usePathname.mockReturnValue("/jobs");
    vi.mocked(getSidebarData).mockResolvedValue({
      sections: [
        {
          title: "招聘业务",
          items: [
            { label: "业务概览", href: "/business-overview", icon: "📈", badge: null },
            { label: "岗位管理", href: "/jobs", icon: "💼", badge: "3" },
          ],
        },
      ],
      user: {
        name: "李梅",
        roleLabel: "招聘专员",
      },
    });

    const element = await AppShell({
      children: createElement("div", null, "content"),
      currentUser: {
        name: "李梅",
        email: "recruiter@example.com",
        role: "RECRUITER",
      },
    });
    const html = renderToStaticMarkup(element);

    expect(html).toContain("招聘业务");
    expect(html).toContain("李梅");
    expect(html).toContain("招聘专员");
    expect(html).not.toContain("系统总览");
    expect(html).not.toContain("后台用户");
    expect(html).not.toContain("/system/users");
  });
});
