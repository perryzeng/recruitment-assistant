import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResumeNoteForm } from "../../../components/resumes/resume-note-form";

describe("ResumeNoteForm", () => {
  it("renders follow-up fields and existing notes", () => {
    const html = renderToStaticMarkup(
      createElement(ResumeNoteForm, {
        resumeId: "resume_chen_zhiyuan",
        existingNotes: [
          {
            id: "note_1",
            authorName: "李梅",
            createdLabel: "3/27 18:00",
            stage: "AI筛选",
            content: "候选人技术背景与岗位高度匹配。",
          },
        ],
      }),
    );

    expect(html).toContain("添加跟进记录");
    expect(html).toContain("阶段");
    expect(html).toContain("记录内容");
    expect(html).toContain("提交记录");
    expect(html).toContain("已提交记录");
    expect(html).toContain("候选人技术背景与岗位高度匹配。");
  });
});
