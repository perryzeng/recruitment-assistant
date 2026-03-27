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

export function HrSalaryReviewForm({
  resumeId,
  initialValues,
  existingReviews,
}: {
  resumeId: string;
  initialValues: {
    currentSalary: string;
    expectedSalary: string;
    proposedOffer: string;
    decision: string;
    summary: string;
  };
  existingReviews: ExistingReview[];
}) {
  const [currentSalary, setCurrentSalary] = useState(initialValues.currentSalary);
  const [expectedSalary, setExpectedSalary] = useState(initialValues.expectedSalary);
  const [proposedOffer, setProposedOffer] = useState(initialValues.proposedOffer);
  const [decision, setDecision] = useState(initialValues.decision || "发放 Offer");
  const [summary, setSummary] = useState(initialValues.summary);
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
      const response = await fetch(`/api/resumes/${resumeId}/salary-review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentSalary,
          expectedSalary,
          proposedOffer,
          decision,
          summary,
        }),
      });

      if (!response.ok) {
        throw new Error("salary review failed");
      }

      window.location.reload();
    } catch {
      setError("提交人资评价失败，请稍后重试");
      setPending(false);
    }
  }

  return createElement(
    Fragment,
    null,
    createElement(
      "form",
      { className: "surface-card interviewer-panel", onSubmit: handleSubmit },
      createElement(
        "div",
        { className: "surface-card-header" },
        createElement("div", { className: "surface-card-title" }, "人资评价"),
      ),
      ...[
        {
          label: "当前薪资",
          value: currentSalary,
          setter: setCurrentSalary,
          placeholder: "例如：28K",
        },
        {
          label: "期望薪资",
          value: expectedSalary,
          setter: setExpectedSalary,
          placeholder: "例如：35K",
        },
        {
          label: "建议 Offer",
          value: proposedOffer,
          setter: setProposedOffer,
          placeholder: "例如：31K",
        },
      ].map((field) =>
        createElement(
          "label",
          { key: field.label, className: "upload-note-field" },
          createElement("span", { className: "surface-card-note" }, field.label),
          createElement("input", {
            className: "panel-input",
            value: field.value,
            placeholder: field.placeholder,
            onChange: (event: ChangeEvent<HTMLInputElement>) =>
              field.setter(event.currentTarget.value),
          }),
        ),
      ),
      createElement(
        "label",
        { className: "upload-note-field" },
        createElement("span", { className: "surface-card-note" }, "结论"),
        createElement(
          "select",
          {
            className: "job-form-input",
            value: decision,
            onChange: handleSelectChange(setDecision),
          },
          ...["发放 Offer", "暂缓", "不录用"].map((item) =>
            createElement("option", { key: item, value: item }, item),
          ),
        ),
      ),
      createElement(
        "label",
        { className: "upload-note-field" },
        createElement("span", { className: "surface-card-note" }, "综合印象"),
        createElement("textarea", {
          className: "panel-textarea",
          value: summary,
          placeholder: "例如：候选人方向清晰，薪资预期略高，可先按建议区间推进。",
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) =>
            setSummary(event.currentTarget.value),
        }),
      ),
      error ? createElement("span", { className: "surface-card-note" }, error) : null,
      createElement(
        "button",
        { type: "submit", className: "topbar-btn", disabled: pending },
        pending ? "提交中..." : "提交人资评价",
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
        ? createElement("div", { className: "surface-card-note" }, "暂无人资评价")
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
                  createElement("strong", null, "人资评价"),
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
