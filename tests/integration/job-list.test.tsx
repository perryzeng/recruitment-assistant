import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JobList } from "../../components/jobs/job-list";

describe("JobList", () => {
  it("maps job statuses to readable chinese labels", () => {
    const html = renderToStaticMarkup(
      createElement(JobList, {
        jobs: [
          {
            id: "job_open",
            title: "前端",
            description: "desc",
            requirements: "req",
            status: "OPEN",
            departmentId: "dept_1",
            createdById: "user_1",
            createdAt: new Date("2026-03-20T00:00:00Z"),
            updatedAt: new Date("2026-03-20T00:00:00Z"),
            department: {
              id: "dept_1",
              name: "技术部",
              createdAt: new Date("2026-03-20T00:00:00Z"),
            },
            _count: {
              resumes: 1,
            },
          },
          {
            id: "job_paused",
            title: "产品",
            description: "desc",
            requirements: "req",
            status: "PAUSED",
            departmentId: "dept_1",
            createdById: "user_1",
            createdAt: new Date("2026-03-20T00:00:00Z"),
            updatedAt: new Date("2026-03-20T00:00:00Z"),
            department: {
              id: "dept_1",
              name: "产品部",
              createdAt: new Date("2026-03-20T00:00:00Z"),
            },
            _count: {
              resumes: 2,
            },
          },
        ] as any,
      }),
    );

    expect(html).toContain("招募中");
    expect(html).toContain("已暂停");
    expect(html).not.toContain(">PAUSED<");
  });
});
