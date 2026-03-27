import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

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

import SystemRolesPage from "../../app/(dashboard)/system/roles/page";
import { auth } from "../../auth";

describe("system roles page", () => {
  beforeEach(() => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "admin_1", role: "ADMIN" },
    } as Awaited<ReturnType<typeof auth>>);
  });

  it("renders role cards for the supported system roles", async () => {
    const html = renderToStaticMarkup(await SystemRolesPage());

    expect(html).toContain("角色权限");
    expect(html).toContain("ADMIN");
    expect(html).toContain("HR_MANAGER");
    expect(html).toContain("RECRUITER");
    expect(html).toContain("INTERVIEWER");
  });

  it("redirects recruiters away from the system roles page", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "recruiter_1", role: "RECRUITER" },
    } as Awaited<ReturnType<typeof auth>>);

    await SystemRolesPage();

    expect(redirect).toHaveBeenCalledWith("/jobs");
  });
});
