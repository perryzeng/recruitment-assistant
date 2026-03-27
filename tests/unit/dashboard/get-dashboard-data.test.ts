import { describe, expect, it } from "vitest";
import { buildDashboardData } from "../../../lib/dashboard/get-dashboard-data";

describe("buildDashboardData", () => {
  it("builds real stats, jobs, and todos from queried records", () => {
    const data = buildDashboardData({
      now: new Date("2026-03-27T12:00:00.000Z"),
      openJobCount: 2,
      totalResumeCount: 5,
      interviewingCount: 2,
      pendingActionCount: 3,
      jobs: [
        {
          id: "job_frontend_architect",
          title: "高级前端工程师",
          status: "OPEN",
          createdAt: new Date("2026-03-24T12:00:00.000Z"),
          department: { name: "技术部" },
          _count: { resumes: 3 },
          resumes: [{ status: "INTERVIEW_1" }, { status: "SHORTLISTED" }, { status: "REJECTED" }],
        },
      ],
      actionableResumes: [
        {
          id: "resume_pending",
          candidateName: "陈志远",
          status: "PENDING",
          updatedAt: new Date("2026-03-27T11:50:00.000Z"),
          job: { id: "job_frontend_architect", title: "高级前端工程师" },
        },
        {
          id: "resume_shortlisted",
          candidateName: "王芳",
          status: "SHORTLISTED",
          updatedAt: new Date("2026-03-27T09:00:00.000Z"),
          job: { id: "job_pm", title: "产品经理" },
        },
        {
          id: "resume_offer",
          candidateName: "李雷",
          status: "OFFER",
          updatedAt: new Date("2026-03-26T12:00:00.000Z"),
          job: { id: "job_ops", title: "运营负责人" },
        },
      ],
    });

    expect(data.stats).toEqual([
      expect.objectContaining({ label: "在招岗位", value: "2", tone: "blue" }),
      expect.objectContaining({ label: "收到简历", value: "5", tone: "green" }),
      expect.objectContaining({ label: "面试中", value: "2", tone: "orange" }),
      expect.objectContaining({ label: "待处理", value: "3", tone: "purple" }),
    ]);
    expect(data.jobs).toEqual([
      expect.objectContaining({
        href: "/jobs/job_frontend_architect",
        title: "高级前端工程师",
        resumes: "3",
        interviews: "1",
        status: "招募中",
      }),
    ]);
    expect(data.todos).toEqual([
      expect.objectContaining({
        text: "陈志远待初筛",
        href: "/jobs/job_frontend_architect/resumes/resume_pending",
      }),
      expect.objectContaining({
        text: "王芳待安排面试",
        href: "/jobs/job_pm/resumes/resume_shortlisted",
      }),
      expect.objectContaining({
        text: "李雷待发 Offer",
        href: "/jobs/job_ops/resumes/resume_offer",
      }),
    ]);
  });
});
