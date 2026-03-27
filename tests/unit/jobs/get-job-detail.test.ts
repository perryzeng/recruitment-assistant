import { describe, expect, it } from "vitest";
import { buildJobDetailViewModel } from "../../../lib/jobs/get-job-detail";

describe("buildJobDetailViewModel", () => {
  it("sorts resumes by match score and groups the filters", () => {
    const view = buildJobDetailViewModel({
      id: "job_frontend_architect",
      title: "高级前端工程师",
      description: "负责核心业务前端架构设计、性能优化和团队协作规范建设。",
      requirements: "5年 React / TypeScript 经验",
      status: "OPEN",
      department: {
        id: "dept_tech",
        name: "技术部",
        createdAt: new Date(),
      },
      createdBy: {
        name: "张晓明",
        email: "hr@example.com",
      },
      createdAt: new Date("2026-03-25T10:00:00.000Z"),
      updatedAt: new Date("2026-03-25T10:00:00.000Z"),
      resumes: [
        {
          id: "resume_b",
          candidateName: "王芳",
          filePath: "/tmp/b.pdf",
          fileType: "PDF",
          extractedText: "Vue3 / Webpack",
          ocrProcessed: true,
          matchScore: 85,
          aiSummary: "有 Vue3 经验",
          aiPros: null,
          aiCons: null,
          interviewQuestions: null,
          assignedToId: null,
          assignedTo: null,
          interviewerId: null,
          interviewer: {
            name: "张强",
          },
          status: "INTERVIEW_1",
          uploadedAt: new Date("2026-03-27T10:00:00.000Z"),
          updatedAt: new Date("2026-03-27T10:00:00.000Z"),
        },
        {
          id: "resume_a",
          candidateName: "陈志远",
          filePath: "/tmp/a.pdf",
          fileType: "PDF",
          extractedText: "React / TypeScript",
          ocrProcessed: true,
          matchScore: 92,
          aiSummary: "React 深度经验",
          aiPros: null,
          aiCons: null,
          interviewQuestions: null,
          assignedToId: null,
          assignedTo: {
            name: "李梅",
          },
          interviewerId: null,
          interviewer: null,
          status: "SHORTLISTED",
          uploadedAt: new Date("2026-03-26T10:00:00.000Z"),
          updatedAt: new Date("2026-03-26T10:00:00.000Z"),
        },
        {
          id: "resume_c",
          candidateName: "刘明",
          filePath: "/tmp/c.pdf",
          fileType: "PDF",
          extractedText: "jQuery / CSS",
          ocrProcessed: true,
          matchScore: null,
          aiSummary: null,
          aiPros: null,
          aiCons: null,
          interviewQuestions: null,
          assignedToId: null,
          assignedTo: null,
          interviewerId: null,
          interviewer: null,
          status: "REJECTED",
          uploadedAt: new Date("2026-03-25T08:00:00.000Z"),
          updatedAt: new Date("2026-03-25T08:00:00.000Z"),
        },
      ],
    } as Parameters<typeof buildJobDetailViewModel>[0]);

    expect(view.cards[0].candidateName).toBe("陈志远");
    expect(view.cards[1].candidateName).toBe("王芳");
    expect(view.cards[2].candidateName).toBe("刘明");
    expect(view.filters).toEqual([
      expect.objectContaining({ label: "全部", count: 3 }),
      expect.objectContaining({ label: "待筛选", count: 1 }),
      expect.objectContaining({ label: "面试中", count: 1 }),
      expect.objectContaining({ label: "已淘汰", count: 1 }),
    ]);
    expect(view.cards[0].tags).toContain("React");
    expect(view.cards[0].tags).toContain("TypeScript");
    expect(view.job.uploadHref).toBe("/jobs/job_frontend_architect/resumes/upload");
  });

  it("filters cards by the selected workflow bucket", () => {
    const job = {
      id: "job_frontend_architect",
      title: "高级前端工程师",
      description: "负责核心业务前端架构设计、性能优化和团队协作规范建设。",
      requirements: "5年 React / TypeScript 经验",
      status: "OPEN",
      department: {
        id: "dept_tech",
        name: "技术部",
        createdAt: new Date(),
      },
      createdBy: {
        name: "张晓明",
        email: "hr@example.com",
      },
      createdAt: new Date("2026-03-25T10:00:00.000Z"),
      updatedAt: new Date("2026-03-25T10:00:00.000Z"),
      resumes: [
        {
          id: "resume_screening",
          candidateName: "王芳",
          filePath: "/tmp/a.pdf",
          fileType: "PDF",
          extractedText: "React",
          ocrProcessed: true,
          matchScore: 60,
          aiSummary: null,
          aiPros: null,
          aiCons: null,
          interviewQuestions: null,
          assignedToId: null,
          assignedTo: null,
          interviewerId: null,
          interviewer: null,
          uploadedById: null,
          uploadedBy: null,
          uploaderNote: null,
          status: "EVALUATING",
          uploadedAt: new Date("2026-03-27T10:00:00.000Z"),
          updatedAt: new Date("2026-03-27T10:00:00.000Z"),
        },
        {
          id: "resume_interviewing",
          candidateName: "陈志远",
          filePath: "/tmp/b.pdf",
          fileType: "PDF",
          extractedText: "TypeScript",
          ocrProcessed: true,
          matchScore: 92,
          aiSummary: null,
          aiPros: null,
          aiCons: null,
          interviewQuestions: null,
          assignedToId: null,
          assignedTo: null,
          interviewerId: null,
          interviewer: null,
          uploadedById: null,
          uploadedBy: null,
          uploaderNote: null,
          status: "INTERVIEW_1",
          uploadedAt: new Date("2026-03-27T11:00:00.000Z"),
          updatedAt: new Date("2026-03-27T11:00:00.000Z"),
        },
      ],
    } as Parameters<typeof buildJobDetailViewModel>[0];

    const view = buildJobDetailViewModel(job, "interviewing");

    expect(view.cards).toHaveLength(1);
    expect(view.cards[0]?.candidateName).toBe("陈志远");
    expect(view.filters.find((item) => item.key === "interviewing")?.active).toBe(true);
    expect(view.filters.find((item) => item.key === "screening")?.href).toBe(
      "/jobs/job_frontend_architect?filter=screening",
    );
  });
});
