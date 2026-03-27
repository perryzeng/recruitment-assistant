import { describe, expect, it } from "vitest";
import { buildInterviewScheduleViewModel } from "../../../lib/interviews/get-schedule";

describe("buildInterviewScheduleViewModel", () => {
  it("groups interviews into summary buckets and cards", () => {
    const view = buildInterviewScheduleViewModel([
      {
        id: "interview_1",
        token: "interview_token_1",
        status: "PENDING",
        startedAt: null,
        completedAt: null,
        createdAt: new Date("2026-03-27T09:00:00Z"),
        recommendation: null,
        resume: {
          id: "resume_1",
          candidateName: "陈志远",
          uploadedAt: new Date("2026-03-26T09:00:00Z"),
          assignedTo: { name: "李梅" },
          job: {
            id: "job_1",
            title: "高级前端工程师",
            department: { name: "技术部" },
          },
        },
      },
      {
        id: "interview_2",
        token: "interview_token_2",
        status: "COMPLETED",
        startedAt: new Date("2026-03-27T10:00:00Z"),
        completedAt: new Date("2026-03-27T10:30:00Z"),
        createdAt: new Date("2026-03-27T09:30:00Z"),
        recommendation: "PROCEED",
        resume: {
          id: "resume_2",
          candidateName: "王芳",
          uploadedAt: new Date("2026-03-26T09:00:00Z"),
          assignedTo: null,
          job: {
            id: "job_2",
            title: "产品经理",
            department: { name: "产品部" },
          },
        },
      },
    ] as any);

    expect(view.summary.total).toBe(2);
    expect(view.summary.pending).toBe(1);
    expect(view.summary.completed).toBe(1);
    expect(view.cards[0].candidateName).toBe("王芳");
    expect(view.cards[1].candidateName).toBe("陈志远");
    expect(view.cards[0].reportHref).toBe("/interviews/interview_token_2/report");
    expect(view.cards[1].interviewHref).toBe("/interview/interview_token_1");
  });
});
