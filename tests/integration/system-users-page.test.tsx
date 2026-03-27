import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

vi.mock("../../lib/system/get-system-users", () => ({
  getSystemUsers: vi.fn(async () => ({
    summary: {
      total: 4,
      active: 3,
      disabled: 1,
    },
    users: [
      {
        id: "user_admin",
        name: "系统管理员",
        email: "admin@example.com",
        roleLabel: "管理员",
        statusLabel: "启用中",
        statusTone: "green",
        lastLoginLabel: "3/27 08:00",
        nextStatus: "DISABLED",
        nextStatusLabel: "禁用",
      },
    ],
  })),
}));

vi.mock("../../components/system/system-user-status-button", () => ({
  SystemUserStatusButton: ({ nextStatusLabel }: { nextStatusLabel: string }) =>
    `动作:${nextStatusLabel}`,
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

import SystemUsersPage from "../../app/(dashboard)/system/users/page";
import { auth } from "../../auth";

describe("system users page", () => {
  beforeEach(() => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "admin_1", role: "ADMIN" },
    } as Awaited<ReturnType<typeof auth>>);
  });

  it("renders system users and status actions", async () => {
    const html = renderToStaticMarkup(await SystemUsersPage());

    expect(html).toContain("后台用户");
    expect(html).toContain("系统管理员");
    expect(html).toContain("admin@example.com");
    expect(html).toContain("启用中");
    expect(html).toContain("动作:禁用");
  });

  it("redirects recruiters away from the system users page", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "recruiter_1", role: "RECRUITER" },
    } as Awaited<ReturnType<typeof auth>>);

    await SystemUsersPage();

    expect(redirect).toHaveBeenCalledWith("/jobs");
  });
});
