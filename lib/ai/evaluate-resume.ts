import Anthropic from "@anthropic-ai/sdk";
import { loadEnv } from "../env";

type ResumeEvaluationInput = {
  jobRequirements: string;
  resumeText: string;
};

export type GeneratedInterviewQuestion = {
  question: string;
  category: "TECHNICAL" | "MANAGEMENT" | "BEHAVIORAL" | "HR";
  isResumeRelated: boolean;
  answer?: string;
};

export type ResumeEvaluationResult = {
  matchScore: number | null;
  summary: string;
  pros: string[];
  cons: string[];
  interviewQuestions: GeneratedInterviewQuestion[];
  rawText: string;
};

const MAX_SUMMARY_LENGTH = 300;

export function buildResumeEvaluationPrompt(
  input: ResumeEvaluationInput,
): string {
  return `
你是招聘评估助手。请基于岗位要求和候选人简历输出 JSON。

输出格式：
{
  "matchScore": 0-100 的整数,
  "summary": "控制在 300 字以内、2-4 句、尽量简洁的中文总结",
  "pros": ["3 条中文优势"],
  "cons": ["2-3 条中文待确认点"],
  "interviewQuestions": [
    {
      "question": "中文面试问题",
      "category": "TECHNICAL | MANAGEMENT | BEHAVIORAL | HR",
      "isResumeRelated": true,
      "answer": "简短参考答案"
    }
  ]
}

岗位要求：
${input.jobRequirements}

简历内容：
${input.resumeText}
  `.trim();
}

function normalizeSummary(summary: string): string {
  const compact = summary.replace(/\s+/g, " ").trim();

  if (compact.length <= MAX_SUMMARY_LENGTH) {
    return compact;
  }

  return `${compact.slice(0, MAX_SUMMARY_LENGTH - 3).trimEnd()}...`;
}

function normalizeQuestion(value: unknown): GeneratedInterviewQuestion | null {
  if (typeof value === "string" && value.trim()) {
    return {
      question: value.trim(),
      category: "TECHNICAL",
      isResumeRelated: false,
    };
  }

  if (!value || typeof value !== "object") {
    return null;
  }

  const raw = value as {
    question?: unknown;
    category?: unknown;
    isResumeRelated?: unknown;
    answer?: unknown;
  };

  if (typeof raw.question !== "string" || !raw.question.trim()) {
    return null;
  }

  const category =
    raw.category === "TECHNICAL" ||
    raw.category === "MANAGEMENT" ||
    raw.category === "BEHAVIORAL" ||
    raw.category === "HR"
      ? raw.category
      : "TECHNICAL";

  return {
    question: raw.question.trim(),
    category,
    isResumeRelated: raw.isResumeRelated === true,
    answer: typeof raw.answer === "string" && raw.answer.trim() ? raw.answer.trim() : undefined,
  };
}

function heuristicEvaluation(input: ResumeEvaluationInput): ResumeEvaluationResult {
  const haystack = `${input.jobRequirements} ${input.resumeText}`.toLowerCase();
  const keywordPairs = [
    ["react", 12],
    ["typescript", 12],
    ["node", 8],
    ["性能", 8],
    ["架构", 10],
    ["团队", 10],
    ["管理", 8],
  ] as const;
  const score = Math.min(
    95,
    48 + keywordPairs.reduce((sum, [keyword, weight]) => sum + (haystack.includes(keyword) ? weight : 0), 0),
  );
  const pros = [
    "具备与岗位关键词高度重合的技术栈经历",
    "简历中能看到项目负责范围和结果导向描述",
    "适合优先进入面试环节验证深度与稳定性",
  ];
  const cons = [
    "部分能力点仍需在面试中确认真实深度",
    "需要进一步确认离职动机与团队协作风格",
  ];
  const interviewQuestions: GeneratedInterviewQuestion[] = [
    {
      question: "结合你简历中最有代表性的项目，说明你如何做技术方案拆解和架构决策？",
      category: "TECHNICAL",
      isResumeRelated: true,
      answer: "重点看拆解维度、权衡依据、与业务目标的连接。",
    },
    {
      question: "当线上性能或稳定性出现瓶颈时，你通常如何定位问题并推动改进？",
      category: "TECHNICAL",
      isResumeRelated: haystack.includes("性能"),
      answer: "关注监控指标、复盘链路、优化动作和结果验证。",
    },
    {
      question: "请分享一次你推动协作或影响团队决策的经历。",
      category: haystack.includes("团队") || haystack.includes("管理") ? "MANAGEMENT" : "BEHAVIORAL",
      isResumeRelated: haystack.includes("团队") || haystack.includes("管理"),
      answer: "看候选人如何处理分歧、推进规范、形成共识。",
    },
    {
      question: "你为什么会考虑这次岗位机会，下一阶段最看重什么？",
      category: "HR",
      isResumeRelated: false,
      answer: "用于确认动机、稳定性和岗位匹配预期。",
    },
  ];

  return {
    matchScore: score,
    summary: "候选人与岗位核心技能方向较为贴合，建议结合项目深度、协作能力和稳定性做进一步面试确认。",
    pros,
    cons,
    interviewQuestions,
    rawText: "",
  };
}

function extractTextBlocks(response: Anthropic.Message): string {
  return response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

function normalizeJsonText(rawText: string): string {
  const trimmed = rawText.trim();

  if (trimmed.startsWith("```")) {
    const withoutFenceStart = trimmed.replace(/^```[a-zA-Z]*\n?/, "");
    const withoutFenceEnd = withoutFenceStart.replace(/\n?```$/, "");

    return withoutFenceEnd.trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

export function parseResumeEvaluation(rawText: string): ResumeEvaluationResult {
  try {
    const parsed = JSON.parse(normalizeJsonText(rawText)) as {
      matchScore?: unknown;
      summary?: unknown;
      pros?: unknown;
      cons?: unknown;
      interviewQuestions?: unknown;
    };

    return {
      matchScore:
        typeof parsed.matchScore === "number" ? parsed.matchScore : null,
      summary:
        typeof parsed.summary === "string" && parsed.summary.trim()
          ? normalizeSummary(parsed.summary)
          : normalizeSummary(rawText),
      pros: Array.isArray(parsed.pros)
        ? parsed.pros.filter(
            (item): item is string => typeof item === "string" && item.trim().length > 0,
          )
        : [],
      cons: Array.isArray(parsed.cons)
        ? parsed.cons.filter(
            (item): item is string => typeof item === "string" && item.trim().length > 0,
          )
        : [],
      interviewQuestions: Array.isArray(parsed.interviewQuestions)
        ? parsed.interviewQuestions
            .map(normalizeQuestion)
            .filter((item): item is GeneratedInterviewQuestion => item !== null)
        : [],
      rawText,
    };
  } catch {
    return {
      matchScore: null,
      summary: normalizeSummary(rawText),
      pros: [],
      cons: [],
      interviewQuestions: [],
      rawText,
    };
  }
}

export async function evaluateResume(
  input: ResumeEvaluationInput,
): Promise<ResumeEvaluationResult> {
  const apiKey = loadEnv().ANTHROPIC_API_KEY;

  if (!apiKey || apiKey.startsWith("replace-with")) {
    return heuristicEvaluation(input);
  }

  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1600,
    messages: [
      {
        role: "user",
        content: buildResumeEvaluationPrompt(input),
      },
    ],
  });
  const rawText = extractTextBlocks(response);

  const parsed = parseResumeEvaluation(rawText);

  if (parsed.pros.length === 0 || parsed.interviewQuestions.length === 0) {
    const fallback = heuristicEvaluation(input);

    return {
      ...fallback,
      matchScore: parsed.matchScore ?? fallback.matchScore,
      summary: normalizeSummary(parsed.summary || fallback.summary),
      rawText,
    };
  }

  return {
    ...parsed,
    summary: normalizeSummary(parsed.summary),
  };
}
