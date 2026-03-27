import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { InterviewerReviewForm } from "../../../components/interviews/interviewer-review-form";

describe("InterviewerReviewForm", () => {
  it("renders editable review fields and existing interview notes", () => {
    const html = renderToStaticMarkup(
      createElement(InterviewerReviewForm, {
        resumeId: "resume_chen_zhiyuan",
        existingReviews: [
          {
            id: "note_review_1",
            authorName: "张强",
            createdLabel: "3/27 18:00",
            content: "综合评分：4/5\n建议结论：推进二面\n亮点：技术扎实",
          },
        ],
      }),
    );

    expect(html).toContain("综合评分");
    expect(html).toContain("建议结论");
    expect(html).toContain("亮点");
    expect(html).toContain("风险");
    expect(html).toContain("总结");
    expect(html).toContain("推进二面");
    expect(html).toContain("技术扎实");
    expect(html).toContain("提交面试评价");
  });
});
