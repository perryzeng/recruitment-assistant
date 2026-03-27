import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

vi.mock("../../lib/system/get-business-people", () => ({
  getBusinessPeople: vi.fn(async () => ({
    summary: {
      total: 3,
      hrManagers: 1,
      recruiters: 1,
      interviewers: 1,
    },
    people: [
      {
        id: "user_hr_1",
        name: "张晓明",
        email: "hr@example.com",
        roleLabel: "HR 经理",
        departmentLabel: "技术部",
        statusLabel: "启用中",
        statusTone: "green",
        lastLoginLabel: "3/27 08:00",
      },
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

import SystemPeoplePage from "../../app/(dashboard)/system/people/page";
import { auth } from "../../auth";

describe("system people page", () => {
  beforeEach(() => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "hr_manager_1", role: "HR_MANAGER" },
    } as Awaited<ReturnType<typeof auth>>);
  });

  it("renders business people instead of a placeholder page", async () => {
    const html = renderToStaticMarkup(await SystemPeoplePage());

    expect(html).toContain("业务人员");
    expect(html).toContain("张晓明");
    expect(html).toContain("hr@example.com");
    expect(html).toContain("HR 经理");
    expect(html).not.toContain("功能建设中");
  });

  it("redirects recruiters away from the business people page", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "recruiter_1", role: "RECRUITER" },
    } as Awaited<ReturnType<typeof auth>>);

    await SystemPeoplePage();

    expect(redirect).toHaveBeenCalledWith("/jobs");
  });
});
