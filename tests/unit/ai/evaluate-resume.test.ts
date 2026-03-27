import { describe, expect, it } from "vitest";
import {
  buildResumeEvaluationPrompt,
  parseResumeEvaluation,
} from "../../../lib/ai/evaluate-resume";

describe("buildResumeEvaluationPrompt", () => {
  it("includes job requirements and resume text", () => {
    const prompt = buildResumeEvaluationPrompt({
      jobRequirements: "5年后端开发经验",
      resumeText: "候选人具备6年 Node.js 经验",
    });

    expect(prompt).toContain("5年后端开发经验");
    expect(prompt).toContain("候选人具备6年 Node.js 经验");
    expect(prompt).toContain("300 字");
  });

  it("parses summary, score, and interview questions from json", () => {
    expect(
      parseResumeEvaluation(
        JSON.stringify({
          matchScore: 88,
          summary: "候选人与岗位高度匹配",
          pros: ["技术栈匹配", "项目经历完整"],
          cons: ["稳定性待确认"],
          interviewQuestions: [
            {
              question: "请介绍一个高并发项目",
              category: "TECHNICAL",
              isResumeRelated: true,
              answer: "关注指标、方案和结果",
            },
            "如何做性能优化？",
          ],
        }),
      ),
    ).toEqual({
      matchScore: 88,
      summary: "候选人与岗位高度匹配",
      pros: ["技术栈匹配", "项目经历完整"],
      cons: ["稳定性待确认"],
      interviewQuestions: [
        {
          question: "请介绍一个高并发项目",
          category: "TECHNICAL",
          isResumeRelated: true,
          answer: "关注指标、方案和结果",
        },
        {
          question: "如何做性能优化？",
          category: "TECHNICAL",
          isResumeRelated: false,
        },
      ],
      rawText:
        '{"matchScore":88,"summary":"候选人与岗位高度匹配","pros":["技术栈匹配","项目经历完整"],"cons":["稳定性待确认"],"interviewQuestions":[{"question":"请介绍一个高并发项目","category":"TECHNICAL","isResumeRelated":true,"answer":"关注指标、方案和结果"},"如何做性能优化？"]}',
    });
  });

  it("parses fenced json returned by the model", () => {
    expect(
      parseResumeEvaluation(`\`\`\`json
{"matchScore":81,"summary":"候选人匹配度较高","pros":["技术栈匹配"],"cons":["需确认沟通能力"],"interviewQuestions":[{"question":"请介绍一个复杂项目","category":"TECHNICAL","isResumeRelated":true}]}
\`\`\``),
    ).toEqual({
      matchScore: 81,
      summary: "候选人匹配度较高",
      pros: ["技术栈匹配"],
      cons: ["需确认沟通能力"],
      interviewQuestions: [
        {
          question: "请介绍一个复杂项目",
          category: "TECHNICAL",
          isResumeRelated: true,
        },
      ],
      rawText:
        "```json\n{\"matchScore\":81,\"summary\":\"候选人匹配度较高\",\"pros\":[\"技术栈匹配\"],\"cons\":[\"需确认沟通能力\"],\"interviewQuestions\":[{\"question\":\"请介绍一个复杂项目\",\"category\":\"TECHNICAL\",\"isResumeRelated\":true}]}\n```",
    });
  });

  it("trims overlong summaries to about 300 characters", () => {
    const longSummary = "候选人匹配度较高。".repeat(40);

    const result = parseResumeEvaluation(
      JSON.stringify({
        matchScore: 81,
        summary: longSummary,
        pros: ["技术栈匹配"],
        cons: ["需确认沟通能力"],
        interviewQuestions: [],
      }),
    );

    expect(result.summary.length).toBeLessThanOrEqual(300);
  });
});
