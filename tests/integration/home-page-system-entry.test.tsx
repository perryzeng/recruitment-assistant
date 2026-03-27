import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../lib/db", () => ({
  db: {
    job: {
      count: vi.fn(),
      findMany: vi.fn(),
    },
    resume: {
      count: vi.fn(),
    },
    aiInterview: {
      count: vi.fn(),
    },
  },
}));

import HomePage from "../../app/page";
import { db } from "../../lib/db";

describe("home page system entry", () => {
  beforeEach(() => {
    vi.mocked(db.job.count).mockResolvedValue(1);
    vi.mocked(db.resume.count).mockResolvedValue(6);
    vi.mocked(db.aiInterview.count).mockResolvedValue(2);
    vi.mocked(db.job.findMany).mockResolvedValue([
      {
        id: "job_ops_manager",
        title: "招聘运营经理",
        description: "负责招聘流程治理与交付协同。",
        requirements: "招聘运营 / 数据分析",
        status: "OPEN",
        departmentId: "dept_ops",
        createdById: "user_ops",
        createdAt: new Date("2026-03-20T00:00:00Z"),
        updatedAt: new Date("2026-03-20T00:00:00Z"),
        department: {
          id: "dept_ops",
          name: "招聘运营部",
          createdAt: new Date("2026-03-20T00:00:00Z"),
        },
        _count: {
          resumes: 6,
        },
      },
    ] as any);
  });

  it("markets recruitment and system management as a unified backend entry", async () => {
    const html = renderToStaticMarkup(await HomePage());

    expect(html).toContain("招聘业务 + 系统管理一体化后台");
    expect(html).toContain("招聘业务");
    expect(html).toContain("系统管理");
    expect(html).toContain("进入登录");
    expect(html).toContain("进入后台");
    expect(html).toContain("查看后台模块");
    expect(html).toContain("/login");
    expect(html).toContain("/dashboard");
    expect(html).toContain("/system/users");
    expect(html).toContain("<strong>1</strong><span>在招岗位</span>");
    expect(html).toContain("<strong>6</strong><span>收到简历</span>");
    expect(html).toContain("<strong>2</strong><span>AI 面试</span>");
  });
});
