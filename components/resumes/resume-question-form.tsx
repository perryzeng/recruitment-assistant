"use client";

import {
  createElement,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

const categories = [
  { value: "TECHNICAL", label: "技术考察" },
  { value: "MANAGEMENT", label: "团队管理" },
  { value: "BEHAVIORAL", label: "行为能力" },
  { value: "HR", label: "HR 评估" },
];

export function ResumeQuestionForm({ resumeId }: { resumeId: string }) {
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("TECHNICAL");
  const [isResumeRelated, setIsResumeRelated] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/resumes/${resumeId}/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          category,
          isResumeRelated,
        }),
      });

      if (!response.ok) {
        throw new Error("resume question failed");
      }

      window.location.reload();
    } catch {
      setError("添加题目失败，请稍后重试");
      setPending(false);
    }
  }

  return createElement(
    "form",
    { className: "surface-card interviewer-panel", onSubmit: handleSubmit },
    createElement(
      "div",
      { className: "surface-card-header" },
      createElement("div", { className: "surface-card-title" }, "补充面试题"),
    ),
    createElement(
      "label",
      { className: "upload-note-field" },
      createElement("span", { className: "surface-card-note" }, "题目内容"),
      createElement("textarea", {
        className: "panel-textarea",
        value: question,
        placeholder: "例如：如果要在一个月内接手前端架构，你会先做哪些治理动作？",
        onChange: (event: ChangeEvent<HTMLTextAreaElement>) =>
          setQuestion(event.currentTarget.value),
      }),
    ),
    createElement(
      "label",
      { className: "upload-note-field" },
      createElement("span", { className: "surface-card-note" }, "题目分类"),
      createElement(
        "select",
        {
          className: "job-form-input",
          value: category,
          onChange: (event: ChangeEvent<HTMLSelectElement>) =>
            setCategory(event.currentTarget.value),
        },
        ...categories.map((item) =>
          createElement("option", { key: item.value, value: item.value }, item.label),
        ),
      ),
    ),
    createElement(
      "label",
      {
        className: "upload-note-field",
        style: { display: "flex", alignItems: "center", gap: 8 },
      },
      createElement("input", {
        type: "checkbox",
        checked: isResumeRelated,
        onChange: (event: ChangeEvent<HTMLInputElement>) =>
          setIsResumeRelated(event.currentTarget.checked),
      }),
      createElement("span", { className: "surface-card-note" }, "标记为简历相关"),
    ),
    error ? createElement("span", { className: "surface-card-note" }, error) : null,
    createElement(
      "button",
      { type: "submit", className: "topbar-btn", disabled: pending },
      pending ? "添加中..." : "添加题目",
    ),
  );
}
