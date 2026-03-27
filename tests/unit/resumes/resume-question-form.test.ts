import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResumeQuestionForm } from "../../../components/resumes/resume-question-form";

describe("ResumeQuestionForm", () => {
  it("renders question fields for manual additions", () => {
    const html = renderToStaticMarkup(
      createElement(ResumeQuestionForm, {
        resumeId: "resume_chen_zhiyuan",
      }),
    );

    expect(html).toContain("补充面试题");
    expect(html).toContain("题目内容");
    expect(html).toContain("题目分类");
    expect(html).toContain("标记为简历相关");
    expect(html).toContain("添加题目");
  });
});
