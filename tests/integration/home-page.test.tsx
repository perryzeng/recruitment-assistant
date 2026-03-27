import { createElement } from "react";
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

describe("home page", () => {
  beforeEach(() => {
    vi.mocked(db.job.count).mockResolvedValue(4);
    vi.mocked(db.resume.count).mockResolvedValue(19);
    vi.mocked(db.aiInterview.count).mockResolvedValue(7);
    vi.mocked(db.job.findMany).mockResolvedValue([
      {
        id: "job_frontend_architect",
        title: "高级前端工程师",
        description: "负责核心业务前端架构设计与性能优化。",
        requirements: "React / TypeScript",
        status: "OPEN",
        departmentId: "dept_1",
        createdById: "user_1",
        createdAt: new Date("2026-03-20T00:00:00Z"),
        updatedAt: new Date("2026-03-20T00:00:00Z"),
        department: {
          id: "dept_1",
          name: "技术部",
          createdAt: new Date("2026-03-20T00:00:00Z"),
        },
        _count: {
          resumes: 12,
        },
      },
    ] as any);
  });

  it("renders a real entry point instead of the scaffold placeholder", async () => {
    const html = renderToStaticMarkup(await HomePage());

    expect(html).toContain("招聘助手");
    expect(html).toContain("进入登录");
    expect(html).toContain("最近岗位");
    expect(html).toContain("高级前端工程师");
    expect(html).toContain("<strong>4</strong><span>在招岗位</span>");
    expect(html).toContain("<strong>19</strong><span>收到简历</span>");
    expect(html).toContain("<strong>7</strong><span>AI 面试</span>");
    expect(html).not.toContain("Task 1 scaffold is ready.");
  });
});
