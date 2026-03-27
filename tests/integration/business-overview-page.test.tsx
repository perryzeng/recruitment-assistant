import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../lib/system/get-business-overview-data", () => ({
  getBusinessOverviewData: vi.fn(async () => ({
    stats: [
      { label: "在招岗位", value: "2", trend: "2 个开放中", tone: "blue" },
      { label: "收到简历", value: "5", trend: "累计候选人", tone: "green" },
      { label: "面试中", value: "1", trend: "1 份推进中", tone: "orange" },
      { label: "待处理", value: "2", trend: "2 份待人工处理", tone: "purple" },
    ],
    jobs: [
      {
        href: "/jobs/job_frontend_architect",
        title: "高级前端工程师",
        meta: "技术部 · 发布于 3 天前",
        resumes: "3",
        interviews: "1",
        status: "招募中",
      },
    ],
    todos: [
      {
        href: "/jobs/job_frontend_architect/resumes/resume_chen_zhiyuan",
        text: "陈志远待初筛",
        time: "10 分钟前",
      },
    ],
  })),
}));

import BusinessOverviewPage from "../../app/(dashboard)/business-overview/page";

describe("business overview page", () => {
  it("renders the former recruitment dashboard content under business overview", async () => {
    const html = renderToStaticMarkup(await BusinessOverviewPage());

    expect(html).toContain("业务概览");
    expect(html).toContain("在招岗位");
    expect(html).toContain("收到简历");
    expect(html).toContain("岗位列表");
    expect(html).toContain("待处理");
    expect(html).toContain("/jobs/job_frontend_architect");
    expect(html).toContain("陈志远待初筛");
    expect(html).not.toContain("系统管理");
  });
});
