import { describe, expect, it } from "vitest";
import { buildCandidatesViewModel } from "../../../lib/candidates/get-candidates";

describe("buildCandidatesViewModel", () => {
  it("sorts candidates by match score and builds action links", () => {
    const view = buildCandidatesViewModel([
      {
        id: "resume_b",
        jobId: "job_a",
        candidateName: "王芳",
        filePath: "/tmp/b.pdf",
        fileType: "PDF",
        extractedText: null,
        ocrProcessed: false,
        matchScore: 85,
        aiSummary: null,
        aiPros: null,
        aiCons: null,
        interviewQuestions: null,
        assignedToId: null,
        assignedTo: null,
        interviewerId: null,
        interviewer: null,
        status: "SHORTLISTED",
        uploadedAt: new Date("2026-03-27T10:00:00.000Z"),
        updatedAt: new Date("2026-03-27T10:00:00.000Z"),
        job: {
          id: "job_a",
          title: "产品经理",
          description: "",
          requirements: "",
          status: "OPEN",
          departmentId: "dept_a",
          createdById: "user_a",
          createdAt: new Date(),
          updatedAt: new Date(),
          department: {
            id: "dept_a",
            name: "产品部",
            createdAt: new Date(),
          },
        },
        interviews: [],
      },
      {
        id: "resume_a",
        jobId: "job_b",
        candidateName: "陈志远",
        filePath: "/tmp/a.pdf",
        fileType: "PDF",
        extractedText: null,
        ocrProcessed: false,
        matchScore: 92,
        aiSummary: null,
        aiPros: null,
        aiCons: null,
        interviewQuestions: null,
        assignedToId: null,
        assignedTo: {
          id: "user_a",
          name: "李梅",
          email: "recruiter@example.com",
          passwordHash: "x",
          role: "RECRUITER",
          departmentId: null,
          createdAt: new Date(),
        },
        interviewerId: null,
        interviewer: null,
        status: "INTERVIEW_1",
        uploadedAt: new Date("2026-03-26T10:00:00.000Z"),
        updatedAt: new Date("2026-03-26T10:00:00.000Z"),
        job: {
          id: "job_b",
          title: "高级前端工程师",
          description: "",
          requirements: "",
          status: "OPEN",
          departmentId: "dept_b",
          createdById: "user_a",
          createdAt: new Date(),
          updatedAt: new Date(),
          department: {
            id: "dept_b",
            name: "技术部",
            createdAt: new Date(),
          },
        },
        interviews: [
          {
            id: "interview_a",
            resumeId: "resume_a",
            token: "interview_demo_token",
            status: "COMPLETED",
            startedAt: null,
            completedAt: null,
            tabSwitchCount: 0,
            report: null,
            recommendation: null,
            createdAt: new Date(),
          },
        ],
      },
    ] as any);

    expect(view.cards[0].candidateName).toBe("陈志远");
    expect(view.cards[0].interviewHref).toBe("/interview/interview_demo_token");
    expect(view.cards[0].reportHref).toBe("/interviews/interview_demo_token/report");
    expect(view.cards[1].candidateName).toBe("王芳");
    expect(view.summary.total).toBe(2);
    expect(view.summary.interviewing).toBe(1);
  });
});
