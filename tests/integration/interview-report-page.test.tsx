import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  InterviewReportView,
} from "../../lib/interviews/interview-report-view";
import type { InterviewViewModel } from "../../lib/interviews/get-interview";

const interview = {
  identifier: "interview_demo",
  interview: {
    id: "ai_demo",
    token: "interview_demo_token",
    status: "COMPLETED",
    startedAt: "2026-03-26T13:50:00.000Z",
    completedAt: "2026-03-26T14:32:00.000Z",
    tabSwitchCount: 1,
    recommendation: "PROCEED",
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
      answer: "通过代码分割、懒加载和 CDN 优化首屏。",
      category: "TECHNICAL",
      isResumeRelated: true,
      relatedResumeExcerpt: "主导百万用户产品前端架构设计",
      sortOrder: 1,
    },
  ],
  notes: [
    {
      id: "note_1",
      authorName: "李梅",
      content: "候选人技术背景与岗位高度匹配。",
      stage: "AI筛选",
      createdAt: "2026-03-26T12:00:00.000Z",
    },
  ],
  report: {
    overallScore: 82,
    recommendation: "PROCEED",
    dimensionScores: {
      technical: 88,
      communication: 72,
      learning: 80,
      teamwork: 75,
    },
    strengths: ["架构思路清晰"],
    weaknesses: ["沟通稍显紧张"],
    anomalies: ["切屏 1 次"],
  },
} satisfies InterviewViewModel;

describe("InterviewReportView", () => {
  it("renders the report sections", () => {
    const html = renderToStaticMarkup(
      createElement(InterviewReportView, { interview }),
    );

    expect(html).toContain("AI 面试报告");
    expect(html).toContain("维度评分");
    expect(html).toContain("逐题评估");
    expect(html).toContain("推进建议");
    expect(html).toContain("面试备注");
    expect(html).toContain(">陈<");
  });
});
