import type { Prisma } from "@prisma/client";
import type { InterviewReportData, InterviewViewModel } from "./get-interview";

export type SubmittedInterviewAnswer = {
  questionId: string;
  answer: string;
};

export function buildInterviewReportFromAnswers(
  interview: InterviewViewModel,
  answers: SubmittedInterviewAnswer[],
): InterviewReportData {
  const normalizedAnswers = answers.map((item) => ({
    questionId: item.questionId,
    answer: item.answer.trim(),
  }));
  const answeredCount = normalizedAnswers.filter((item) => item.answer.length > 0).length;
  const totalLength = normalizedAnswers.reduce((sum, item) => sum + item.answer.length, 0);
  const averageLength =
    answeredCount === 0 ? 0 : Math.round(totalLength / answeredCount);
  const technicalRelatedCount = interview.questions.filter(
    (item) => item.category === "TECHNICAL" && item.isResumeRelated,
  ).length;

  const overallScore = Math.max(
    58,
    Math.min(
      96,
      58 +
        answeredCount * 6 +
        Math.min(18, Math.round(averageLength / 20)) +
        Math.min(8, technicalRelatedCount * 2) -
        interview.interview.tabSwitchCount * 2,
    ),
  );

  const technical = Math.min(95, overallScore + (technicalRelatedCount > 0 ? 4 : 0));
  const communication = Math.max(60, Math.min(90, 60 + Math.round(averageLength / 12)));
  const learning = Math.max(65, Math.min(92, 68 + answeredCount * 3));
  const teamwork = Math.max(
    60,
    Math.min(
      88,
      64 +
        interview.questions.filter((item) => item.category === "MANAGEMENT").length * 4,
    ),
  );

  const recommendation =
    overallScore >= 80 ? "PROCEED" : overallScore >= 68 ? "HOLD" : "REJECT";

  return {
    overallScore,
    recommendation,
    dimensionScores: {
      technical,
      communication,
      learning,
      teamwork,
    },
    strengths: [
      interview.resume.aiPros[0] ?? "回答覆盖了核心技术问题",
      answeredCount >= Math.max(2, Math.ceil(interview.questions.length / 2))
        ? "大部分题目均有完整作答"
        : "对核心题有明确回应",
    ],
    weaknesses: [
      interview.resume.aiCons[0] ?? "部分能力点仍需线下面试追问",
      averageLength < 60 ? "回答颗粒度偏粗，建议在二面继续追问细节" : "表达深度基本够用，需继续验证案例真实性",
    ],
    anomalies:
      interview.interview.tabSwitchCount > 0
        ? [`切屏 ${interview.interview.tabSwitchCount} 次`]
        : ["未发现明显异常行为"],
  };
}

export function toPrismaReportJson(report: InterviewReportData): Prisma.InputJsonValue {
  return {
    overallScore: report.overallScore,
    recommendation: report.recommendation,
    dimensionScores: report.dimensionScores,
    strengths: report.strengths,
    weaknesses: report.weaknesses,
    anomalies: report.anomalies,
  };
}
