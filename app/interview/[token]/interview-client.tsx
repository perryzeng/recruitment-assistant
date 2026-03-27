"use client";

import Link from "next/link";
import { createElement, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { InterviewViewModel } from "../../../lib/interviews/get-interview";

type InterviewMode = "welcome" | "interview" | "done";

type InterviewClientProps = {
  interview: InterviewViewModel;
};

function getInitialMode(status: string): InterviewMode {
  if (status === "COMPLETED" || status === "TERMINATED") {
    return "done";
  }

  if (status === "IN_PROGRESS") {
    return "interview";
  }

  return "welcome";
}

function formatScore(score: number | null) {
  return score ?? "待完成";
}

function formatCategoryLabel(value: string) {
  return (
    {
      TECHNICAL: "技术考察",
      MANAGEMENT: "管理考察",
      BEHAVIORAL: "行为考察",
      HR: "人资考察",
    }[value] ?? value
  );
}

function joinItems(items: string[]) {
  return items.length ? items.join("；") : "";
}

export function InterviewExperienceView({
  interview,
  mode,
  currentIndex = 0,
  answerValue,
  pending = false,
  error = null,
  onStart,
  onAnswerChange,
  onPrevious,
  onNext,
  onSubmit,
}: {
  interview: InterviewViewModel;
  mode: InterviewMode;
  currentIndex?: number;
  answerValue?: string;
  pending?: boolean;
  error?: string | null;
  onStart?: () => void;
  onAnswerChange?: (value: string) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onSubmit?: () => void;
}) {
  const currentQuestion = interview.questions[currentIndex];
  const isLastQuestion = currentIndex >= interview.questions.length - 1;

  return createElement(
    "main",
    { className: "interview-page" },
    createElement(
      "header",
      { className: "interview-topbar" },
      createElement(
        Link,
        { className: "interview-back", href: "/dashboard" },
        "‹ 返回后台",
      ),
      createElement("div", { className: "interview-top-title" }, "AI 智能面试"),
      createElement("span", { className: "interview-badge" }, interview.job.title),
    ),
    mode === "welcome"
      ? createElement(
          "section",
          { className: "welcome-screen" },
          createElement("div", { className: "welcome-logo" }, "🤖"),
          createElement("h1", { className: "welcome-title" }, "AI 智能面试"),
          createElement(
            "p",
            { className: "welcome-sub" },
            `${interview.job.title} · ${interview.job.departmentName}`,
          ),
          createElement(
            "div",
            { className: "info-card" },
            createElement(
              "div",
              { className: "info-row" },
              createElement("div", { className: "info-icon" }, "📋"),
              createElement(
                "div",
                { className: "info-text" },
                createElement(
                  "div",
                  { className: "info-label" },
                  `共 ${interview.questions.length} 道题目`,
                ),
                createElement(
                  "div",
                  { className: "info-desc" },
                  `技术题 ${interview.questions.filter(
                    (item) => item.category === "TECHNICAL",
                  ).length} 题 · 题目已根据简历自动生成`,
                ),
              ),
            ),
            createElement(
              "div",
              { className: "info-row" },
              createElement("div", { className: "info-icon" }, "⏱"),
              createElement(
                "div",
                { className: "info-text" },
                createElement("div", { className: "info-label" }, "逐题完成作答"),
                createElement(
                  "div",
                  { className: "info-desc" },
                  "当前版本支持按顺序回答题目，提交前可返回上一题调整答案",
                ),
              ),
            ),
            createElement(
              "div",
              { className: "info-row" },
              createElement("div", { className: "info-icon" }, "✏️"),
              createElement(
                "div",
                { className: "info-text" },
                createElement("div", { className: "info-label" }, "文字作答"),
                createElement(
                  "div",
                  { className: "info-desc" },
                  "请直接在输入框中完成回答，提交后系统会生成 AI 面试报告",
                ),
              ),
            ),
            createElement(
              "div",
              { className: "info-row" },
              createElement("div", { className: "info-icon" }, "🔒"),
              createElement(
                "div",
                { className: "info-text" },
                createElement("div", { className: "info-label" }, "开始后可依次作答并在提交前调整答案"),
                createElement(
                  "div",
                  { className: "info-desc" },
                  "完成最后一题后提交，本次面试将写入系统并生成报告",
                ),
              ),
            ),
          ),
          createElement(
            "div",
            { className: "rules-card" },
            createElement("div", { className: "rules-title" }, "面试须知"),
            createElement(
              "div",
              { className: "rule-item" },
              `• 当前候选人：${interview.resume.candidateName}`,
            ),
            createElement(
              "div",
              { className: "rule-item" },
              `• 跟进人：${interview.resume.assignedToName ?? "未分配"}`,
            ),
            createElement(
              "div",
              { className: "rule-item" },
              `• 面试官：${interview.resume.interviewerName ?? "未分配"}`,
            ),
          ),
          createElement(
            "button",
            { className: "start-btn", type: "button", onClick: onStart },
            "开始面试",
          ),
        )
      : null,
    mode === "interview"
      ? createElement(
          "section",
          { className: "interview-screen" },
          createElement(
            "div",
            { className: "top-progress" },
              createElement(
                "div",
                { className: "top-progress-bars" },
                ...interview.questions.slice(0, 10).map((question, index) =>
                  createElement("span", {
                    key: question.id,
                    className: `step-dot ${index === currentIndex ? "current" : index < currentIndex ? "done" : ""}`,
                  }),
                ),
              ),
              createElement(
                "div",
                { className: "q-label" },
              `第 ${currentIndex + 1} 题 / ${interview.questions.length} 题 · ${interview.resume.candidateName}`,
            ),
          ),
          createElement(
            "div",
            { className: "interview-body" },
            createElement(
              "div",
              { className: "ai-row" },
              createElement("div", { className: "ai-face" }, "🤖"),
              createElement(
                "div",
                { className: "ai-msg" },
                createElement(
                  "div",
                  { className: "q-tags" },
                  createElement(
                    "span",
                    { className: "qtag qtag-cat" },
                    formatCategoryLabel(currentQuestion?.category ?? "TECHNICAL"),
                  ),
                  currentQuestion?.isResumeRelated
                    ? createElement("span", { className: "qtag qtag-resume" }, "⭐ 简历相关")
                    : createElement("span", { className: "qtag qtag-time" }, "通用题"),
                  createElement("span", { className: "qtag qtag-time" }, "3 分钟"),
                ),
                createElement(
                  "div",
                  { className: "q-body" },
                  currentQuestion?.question ?? "暂无可用题目",
                ),
              ),
            ),
            createElement(
              "div",
              { className: "answer-wrap" },
              createElement("textarea", {
                className: "answer-box",
                placeholder: "请在这里输入你的答案",
                value:
                  answerValue ??
                  currentQuestion?.answer ??
                  "",
                onChange: (event: { currentTarget: { value: string } }) =>
                  onAnswerChange?.(event.currentTarget.value),
              }),
              createElement(
                "div",
                { className: "box-footer" },
                createElement(
                  "div",
                  { className: "char-info" },
                  `已输入 ${(answerValue ?? currentQuestion?.answer ?? "").length} 字`,
                ),
                createElement(
                  "div",
                  { className: "typing-status" },
                  createElement("span", { className: "tsdot" }),
                  "正在记录作答",
                ),
              ),
            ),
            createElement(
              "div",
              { className: "notice" },
                createElement("div", { className: "nitem" }, `共 ${interview.questions.length} 题`),
                createElement("div", { className: "nitem" }, "完成后生成 AI 面试报告"),
                createElement("div", { className: "nitem" }, "支持继续补充答案"),
              ),
              error
                ? createElement("div", { className: "form-error interview-error" }, error)
                : null,
            ),
            createElement(
              "footer",
              { className: "bottom-bar" },
            createElement(
              "button",
              {
                className: "prev-label prev-btn",
                type: "button",
                onClick: onPrevious,
                disabled: pending || currentIndex === 0,
              },
              "‹ 上一题",
            ),
            !isLastQuestion
              ? createElement(
                  "button",
                  {
                    className: "sub-btn",
                    type: "button",
                    onClick: onNext,
                    disabled: pending,
                  },
                  pending ? "处理中..." : "下一题",
                )
              : null,
            createElement(
              "button",
              {
                className: "sub-btn",
                type: "button",
                onClick: onSubmit,
                disabled: pending,
              },
              pending ? "提交中..." : "提交并完成",
            ),
          ),
        )
      : null,
    mode === "done"
      ? createElement(
          "section",
          { className: "done-screen" },
          createElement("div", { className: "done-icon" }, "✅"),
          createElement("h1", { className: "done-title" }, "面试已完成"),
          createElement(
            "p",
            { className: "done-sub" },
            `${interview.resume.candidateName} 已完成 ${interview.job.title} 的 AI 面试，结果已生成报告。`,
          ),
          createElement(
            "div",
            { className: "done-card" },
            createElement(
              "div",
              { className: "done-row" },
              createElement("span", { className: "label" }, "AI 面试总分"),
              createElement("span", { className: "value" }, formatScore(interview.report?.overallScore ?? null)),
            ),
            createElement(
              "div",
              { className: "done-row" },
              createElement("span", { className: "label" }, "题目数量"),
              createElement("span", { className: "value" }, interview.questions.length),
            ),
            createElement(
              "div",
              { className: "done-row" },
              createElement("span", { className: "label" }, "切屏记录"),
              createElement("span", { className: "value" }, `${interview.interview.tabSwitchCount} 次`),
            ),
            createElement(
              "div",
              { className: "done-row" },
              createElement("span", { className: "label" }, "完成时间"),
              createElement("span", { className: "value" }, interview.interview.completedAt ?? "待完成"),
            ),
          ),
          createElement(
            "div",
            { className: "action-row" },
            createElement(
              Link,
              { className: "sub-btn", href: `/interviews/${interview.interview.token}/report` },
              "查看 AI 面试报告",
            ),
          ),
        )
      : null,
  );
}

export function InterviewClient({ interview }: InterviewClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [viewModel, setViewModel] = useState(interview);
  const [mode, setMode] = useState<InterviewMode>(getInitialMode(interview.interview.status));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>(
    Object.fromEntries(interview.questions.map((question) => [question.id, question.answer ?? ""])),
  );

  async function postInterviewUpdate(payload: Record<string, unknown>) {
    const response = await fetch(`/api/interviews/${viewModel.interview.token}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("interview update failed");
    }

    return response.json() as Promise<{
      status: string;
      startedAt?: string;
      completedAt?: string;
      report?: InterviewViewModel["report"];
    }>;
  }

  return createElement(InterviewExperienceView, {
    interview: {
      ...viewModel,
      questions: viewModel.questions.map((question, index) => ({
        ...question,
        answer: answers[question.id] ?? question.answer,
        sortOrder: index + 1,
      })),
    },
    mode,
    currentIndex,
    answerValue:
      viewModel.questions[currentIndex]
        ? answers[viewModel.questions[currentIndex].id] ?? ""
        : "",
    pending: isPending,
    error,
    onStart: () => {
      setError(null);
      startTransition(async () => {
        try {
          const result = await postInterviewUpdate({ action: "start" });
          setViewModel((current) => ({
            ...current,
            interview: {
              ...current.interview,
              status: result.status,
              startedAt: result.startedAt ?? current.interview.startedAt,
            },
          }));
          setMode("interview");
        } catch {
          setError("开始面试失败，请稍后重试");
        }
      });
    },
    onAnswerChange: (value) => {
      const question = viewModel.questions[currentIndex];

      if (!question) {
        return;
      }

      setAnswers((current) => ({
        ...current,
        [question.id]: value,
      }));
    },
    onPrevious: () => {
      setCurrentIndex((current) => Math.max(0, current - 1));
    },
    onNext: () => {
      setCurrentIndex((current) =>
        Math.min(viewModel.questions.length - 1, current + 1),
      );
    },
    onSubmit: () => {
      setError(null);
      startTransition(async () => {
        try {
          const result = await postInterviewUpdate({
            action: "complete",
            answers: viewModel.questions.map((question) => ({
              questionId: question.id,
              answer: answers[question.id] ?? "",
            })),
          });
          setViewModel((current) => ({
            ...current,
            interview: {
              ...current.interview,
              status: result.status,
              completedAt: result.completedAt ?? current.interview.completedAt,
            },
            report: result.report ?? current.report,
            questions: current.questions.map((question) => ({
              ...question,
              answer: answers[question.id] ?? question.answer,
            })),
          }));
          setMode("done");
          startTransition(() => {
            router.refresh();
          });
        } catch {
          setError("提交失败，请稍后重试");
        }
      });
    },
  });
}
