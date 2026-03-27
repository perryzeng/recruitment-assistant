import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JobForm } from "../../../components/jobs/job-form";

describe("job form", () => {
  it("renders the job field labels", () => {
    const html = renderToStaticMarkup(
      createElement(JobForm, { departments: [] }),
    );

    expect(html).toContain("职位名称");
    expect(html).toContain("岗位描述");
    expect(html).toContain("任职要求");
    expect(html).toContain("所属部门");
  });
});
