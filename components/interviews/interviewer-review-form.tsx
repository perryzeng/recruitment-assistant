"use client";

import {
  Fragment,
  createElement,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

type ExistingReview = {
  id: string;
  authorName: string;
  createdLabel: string;
  content: string;
};

export function InterviewerReviewForm({
  resumeId,
  existingReviews,
}: {
  resumeId: string;
  existingReviews: ExistingReview[];
}) {
  const [overallScore, setOverallScore] = useState("4");
  const [recommendation, setRecommendation] = useState("推进二面");
  const [strengths, setStrengths] = useState("");
  const [risks, setRisks] = useState("");
  const [summary, setSummary] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSelectChange(
    setter: (value: string) => void,
  ): (event: ChangeEvent<HTMLSelectElement>) => void {
    return (event) => setter(event.currentTarget.value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/resumes/${resumeId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          overallScore: Number(overallScore),
          recommendation,
          strengths,
          risks,
          summary,
        }),
      });

      if (!response.ok) {
        throw new Error("review failed");
      }

      window.location.reload();
    } catch {
      setError("提交面试评价失败，请稍后重试");
      setPending(false);
    }
  }

  return createElement(
    Fragment,
    null,
    createElement(
      "form",
      { className: "interviewer-panel", onSubmit: handleSubmit },
      createElement(
        "div",
        { className: "surface-card-header" },
        createElement("div", { className: "surface-card-title" }, "面试评价"),
      ),
      createElement(
        "label",
        { className: "upload-note-field" },
        createElement("span", { className: "surface-card-note" }, "综合评分"),
        createElement(
          "select",
          {
            className: "job-form-input",
            value: overallScore,
            onChange: handleSelectChange(setOverallScore),
          },
          ...["1", "2", "3", "4", "5"].map((score) =>
            createElement("option", { key: score, value: score }, `${score} / 5`),
          ),
        ),
      ),
      createElement(
        "label",
        { className: "upload-note-field" },
        createElement("span", { className: "surface-card-note" }, "建议结论"),
        createElement(
          "select",
          {
            className: "job-form-input",
            value: recommendation,
            onChange: handleSelectChange(setRecommendation),
          },
          ...["推进二面", "待定", "不推进"].map((item) =>
            createElement("option", { key: item, value: item }, item),
          ),
        ),
      ),
      ...[
        {
          label: "亮点",
          value: strengths,
          setter: setStrengths,
          placeholder: "例如：技术基础扎实，架构拆解清晰。",
        },
        {
          label: "风险",
          value: risks,
          setter: setRisks,
          placeholder: "例如：沟通表达偏谨慎，需要继续观察。",
        },
        {
          label: "总结",
          value: summary,
          setter: setSummary,
          placeholder: "例如：建议进入下一轮，重点追问复杂项目决策。",
        },
      ].map((field) =>
        createElement(
          "label",
          { key: field.label, className: "upload-note-field" },
          createElement("span", { className: "surface-card-note" }, field.label),
          createElement("textarea", {
            className: "panel-textarea",
            value: field.value,
            placeholder: field.placeholder,
            onChange: (event: ChangeEvent<HTMLTextAreaElement>) =>
              field.setter(event.currentTarget.value),
          }),
        ),
      ),
      error
        ? createElement("span", { className: "surface-card-note" }, error)
        : null,
      createElement(
        "button",
        { type: "submit", className: "topbar-btn", disabled: pending },
        pending ? "提交中..." : "提交面试评价",
      ),
    ),
    createElement(
      "section",
      { className: "surface-card interviewer-panel" },
      createElement(
        "div",
        { className: "surface-card-header" },
        createElement("div", { className: "surface-card-title" }, "已提交评价"),
      ),
      existingReviews.length === 0
        ? createElement("div", { className: "surface-card-note" }, "暂无面试评价")
        : existingReviews.map((review) =>
            createElement(
              "article",
              { key: review.id, className: "timeline-item" },
              createElement("div", { className: "timeline-dot" }),
              createElement(
                "div",
                { className: "timeline-content" },
                createElement(
                  "div",
                  { className: "timeline-meta" },
                  createElement("strong", null, "面试评价"),
                  createElement("span", null, `${review.authorName} · ${review.createdLabel}`),
                ),
                ...review.content.split("\n").map((line) =>
                  createElement("p", { key: `${review.id}-${line}` }, line),
                ),
              ),
            ),
          ),
    ),
  );
}
