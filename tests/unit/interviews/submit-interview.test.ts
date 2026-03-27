import { describe, expect, it } from "vitest";
import type { InterviewViewModel } from "../../../lib/interviews/get-interview";
import { buildInterviewReportFromAnswers } from "../../../lib/interviews/submit-interview";

const interview = {
  identifier: "interview_demo",
  interview: {
    id: "ai_demo",
    token: "interview_demo_token",
    status: "IN_PROGRESS",
    startedAt: "2026-03-26T13:50:00.000Z",
    completedAt: null,
    tabSwitchCount: 1,
    recommendation: null,
  },
  resume: {
    id: "resume_chen_zhiyuan",
    candidateName: "陈志远",
    fileType: "PDF",
    matchScore: 92,
    aiSummary: "候选人有扎实的 React 生态经验。",
    aiPros: ["5年 React 深度经验"],
    aiCons: ["沟通稍显紧张"],
    status: "INTERVIEW_1",
    uploadedAt: "2026-03-26T10:00:00.000Z",
    assignedToName: "李梅",
    interviewerName: "张强",
  },
  job: {
    id: "job_frontend_architect",
    title: "高级前端工程师",
    departmentName: "技术部",
    description: "负责核心业务前端架构设计、性能优化和团队协作规范建设。",
    requirements: "5年 React / TypeScript 经验",
  },
  questions: [
    {
      id: "question_1",
      question: "你主导过百万用户量级产品，具体遇到了哪些前端性能瓶颈？",
      answer: null,
      category: "TECHNICAL",
      isResumeRelated: true,
      relatedResumeExcerpt: "主导百万用户产品前端架构设计",
      sortOrder: 1,
    },
    {
      id: "question_2",
      question: "带 5 人团队时如何推进代码规范落地？",
      answer: null,
      category: "MANAGEMENT",
      isResumeRelated: true,
      relatedResumeExcerpt: "带过5人团队",
      sortOrder: 2,
    },
  ],
  notes: [],
  report: null,
} satisfies InterviewViewModel;

describe("buildInterviewReportFromAnswers", () => {
  it("builds a stable interview report from submitted answers", () => {
    const report = buildInterviewReportFromAnswers(interview, [
      {
        questionId: "question_1",
        answer: "我先做 bundle 分析，再结合监控指标定位首屏瓶颈，之后通过拆包、SSR 和 CDN 缓存把 P90 从 6 秒降到 2 秒左右。",
      },
      {
        questionId: "question_2",
        answer: "我会先定义 ESLint 和 PR 模板，再用 code review 和技术分享把规范真正落到团队流程里。",
      },
    ]);

    expect(report.overallScore).toBeGreaterThanOrEqual(70);
    expect(report.recommendation).toBe("HOLD");
    expect(report.dimensionScores.technical).toBeGreaterThanOrEqual(75);
    expect(report.strengths.length).toBeGreaterThan(0);
    expect(report.weaknesses.length).toBeGreaterThan(0);
  });
});
