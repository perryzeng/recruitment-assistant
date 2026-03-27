import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../../lib/jobs/get-job-detail", () => ({
  getJobDetail: vi.fn(async () => ({
    job: {
      id: "job_frontend_architect",
      title: "高级前端工程师",
      description: "负责核心业务前端架构设计、性能优化和团队协作规范建设。",
      requirements: "5年 React / TypeScript 经验",
      statusLabel: "招募中",
      statusTone: "green",
      departmentName: "技术部",
      creatorName: "张晓明",
      createdLabel: "3 天前",
      totalResumes: 3,
      uploadHref: "/jobs/job_frontend_architect/resumes/upload",
    },
    filters: [
      { key: "all", label: "全部", count: 3, tone: "blue", href: "/jobs/job_frontend_architect", active: true },
      { key: "screening", label: "待筛选", count: 1, tone: "green", href: "/jobs/job_frontend_architect?filter=screening", active: false },
      { key: "interviewing", label: "面试中", count: 1, tone: "orange", href: "/jobs/job_frontend_architect?filter=interviewing", active: false },
      { key: "rejected", label: "已淘汰", count: 1, tone: "slate", href: "/jobs/job_frontend_architect?filter=rejected", active: false },
    ],
    cards: [
      {
        id: "resume_a",
        href: "/jobs/job_frontend_architect/resumes/resume_a",
        candidateName: "陈志远",
        statusLabel: "待面试",
        statusTone: "blue",
        status: "SHORTLISTED",
        matchScoreLabel: "92%",
        matchScoreValue: 92,
        assigneeLabel: "李梅",
        uploadedLabel: "2 天前",
        tags: ["React", "TypeScript"],
      },
    ],
  })),
}));

import JobDetailPage from "../../../app/(dashboard)/jobs/[id]/page";

describe("job detail page", () => {
  it("renders the prototype-aligned detail layout", async () => {
    const element = await JobDetailPage({
      params: Promise.resolve({ id: "job_frontend_architect" }),
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(element);

    expect(html).toContain("高级前端工程师");
    expect(html).toContain("技术部");
    expect(html).toContain("上传简历");
    expect(html).toContain("岗位详情");
    expect(html).toContain("92%");
    expect(html).toContain("陈志远");
    expect(html).toContain("李梅");
    expect(html).toContain("/jobs/job_frontend_architect/resumes/upload");
    expect(html).toContain("/jobs/job_frontend_architect/resumes/resume_a");
    expect(html).toContain("/jobs/job_frontend_architect?filter=screening");
  });
});
