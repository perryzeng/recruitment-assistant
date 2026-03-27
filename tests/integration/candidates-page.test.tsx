import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../lib/candidates/get-candidates", () => ({
  getCandidates: vi.fn(async () => ({
    summary: {
      total: 2,
      active: 2,
      interviewing: 1,
      offers: 0,
    },
    cards: [
      {
        id: "resume_chen",
        candidateName: "陈志远",
        href: "/jobs/job_frontend_architect/resumes/resume_chen",
        jobTitle: "高级前端工程师",
        departmentName: "技术部",
        matchScore: 92,
        status: "INTERVIEW_1",
        statusLabel: "一面中",
        assigneeLabel: "李梅",
        uploaderLabel: "张晓明",
        uploaderNote: "重点跟进",
        uploadedLabel: "2 天前",
        interviewHref: "/interview/interview_demo_token",
        reportHref: "/interviews/interview_demo_token/report",
        salaryHref: "/hr/resumes/resume_chen/salary",
      },
    ],
  })),
}));

vi.mock("../../components/resumes/delete-resume-button", () => ({
  DeleteResumeButton: ({ buttonLabel }: { buttonLabel?: string }) =>
    createElement("button", { type: "button" }, buttonLabel ?? "删除简历"),
}));

import CandidatesPage from "../../app/(dashboard)/candidates/page";

describe("candidates page", () => {
  it("renders candidate actions and summary cards", async () => {
    const element = await CandidatesPage();
    const html = renderToStaticMarkup(createElement(() => element));

    expect(html).toContain("候选人");
    expect(html).toContain("陈志远");
    expect(html).toContain("高级前端工程师");
    expect(html).toContain("AI 面试");
    expect(html).toContain("面试报告");
    expect(html).toContain("人资谈薪");
    expect(html).toContain("删除候选人");
  });
});
