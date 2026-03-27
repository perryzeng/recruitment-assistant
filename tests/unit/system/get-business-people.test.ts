import { describe, expect, it } from "vitest";
import { buildBusinessPeopleView } from "../../../lib/system/get-business-people";

describe("buildBusinessPeopleView", () => {
  it("keeps only business roles and summarizes them by type", () => {
    const view = buildBusinessPeopleView([
      {
        id: "admin_1",
        name: "系统管理员",
        email: "admin@example.com",
        role: "ADMIN",
        status: "ACTIVE",
        lastLoginAt: new Date("2026-03-27T08:00:00.000Z"),
        department: null,
      },
      {
        id: "hr_1",
        name: "张晓明",
        email: "hr@example.com",
        role: "HR_MANAGER",
        status: "ACTIVE",
        lastLoginAt: new Date("2026-03-27T08:00:00.000Z"),
        department: {
          name: "技术部",
        },
      },
      {
        id: "recruiter_1",
        name: "李梅",
        email: "recruiter@example.com",
        role: "RECRUITER",
        status: "DISABLED",
        lastLoginAt: null,
        department: {
          name: "技术部",
        },
      },
    ] as Parameters<typeof buildBusinessPeopleView>[0]);

    expect(view.summary).toEqual({
      total: 2,
      hrManagers: 1,
      recruiters: 1,
      interviewers: 0,
    });
    expect(view.people).toHaveLength(2);
    expect(view.people[0]?.roleLabel).toBe("HR 经理");
    expect(view.people[1]?.statusLabel).toBe("已禁用");
  });
});
