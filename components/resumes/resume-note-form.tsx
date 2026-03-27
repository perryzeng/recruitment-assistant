"use client";

import {
  Fragment,
  createElement,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

type ExistingNote = {
  id: string;
  authorName: string;
  createdLabel: string;
  stage: string;
  content: string;
};

const noteStages = ["初筛跟进", "面试安排", "面试反馈", "人资沟通"];

export function ResumeNoteForm({
  resumeId,
  existingNotes,
}: {
  resumeId: string;
  existingNotes: ExistingNote[];
}) {
  const [stage, setStage] = useState(noteStages[0]);
  const [content, setContent] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/resumes/${resumeId}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stage,
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("resume note failed");
      }

      window.location.reload();
    } catch {
      setError("提交跟进记录失败，请稍后重试");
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
        createElement("div", { className: "surface-card-title" }, "添加跟进记录"),
      ),
      createElement(
        "label",
        { className: "upload-note-field" },
        createElement("span", { className: "surface-card-note" }, "阶段"),
        createElement(
          "select",
          {
            className: "job-form-input",
            value: stage,
            onChange: (event: ChangeEvent<HTMLSelectElement>) =>
              setStage(event.currentTarget.value),
          },
          ...noteStages.map((item) =>
            createElement("option", { key: item, value: item }, item),
          ),
        ),
      ),
      createElement(
        "label",
        { className: "upload-note-field" },
        createElement("span", { className: "surface-card-note" }, "记录内容"),
        createElement("textarea", {
          className: "panel-textarea",
          value: content,
          placeholder: "例如：已与候选人确认周五晚间一面时间。",
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) =>
            setContent(event.currentTarget.value),
        }),
      ),
      error ? createElement("span", { className: "surface-card-note" }, error) : null,
      createElement(
        "button",
        { type: "submit", className: "topbar-btn", disabled: pending },
        pending ? "提交中..." : "提交记录",
      ),
    ),
    createElement(
      "section",
      { className: "surface-card" },
      createElement(
        "div",
        { className: "surface-card-header" },
        createElement("div", { className: "surface-card-title" }, "已提交记录"),
      ),
      createElement(
        "div",
        { className: "timeline-list" },
        existingNotes.length === 0
          ? createElement("div", { className: "timeline-empty" }, "暂无跟进记录")
          : existingNotes.map((note) =>
              createElement(
                "article",
                { key: note.id, className: "timeline-item" },
                createElement("div", { className: "timeline-dot" }),
                createElement(
                  "div",
                  { className: "timeline-content" },
                  createElement(
                    "div",
                    { className: "timeline-meta" },
                    createElement("strong", null, note.stage),
                    createElement("span", null, `${note.authorName} · ${note.createdLabel}`),
                  ),
                  createElement("p", null, note.content),
                ),
              ),
            ),
      ),
    ),
  );
}
