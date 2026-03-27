import type { Department, Job } from "@prisma/client";
import Link from "next/link";
import { createElement } from "react";

type JobWithDepartment = Job & {
  department: Department;
  _count: {
    resumes: number;
  };
};

type JobListProps = {
  jobs: JobWithDepartment[];
};

function getJobStatusLabel(status: Job["status"]) {
  switch (status) {
    case "OPEN":
      return "招募中";
    case "PAUSED":
      return "已暂停";
    case "CLOSED":
      return "已关闭";
  }
}

export function JobList({ jobs }: JobListProps) {
  return createElement(
    "ul",
    { className: "job-prototype-list" },
    ...jobs.map((job) =>
      createElement(
        "li",
        { key: job.id, className: "job-prototype-card" },
        createElement(
          "div",
          { className: "job-prototype-main" },
          createElement(
            "div",
            { className: "job-prototype-head" },
            createElement("h2", null, job.title),
            createElement("span", { className: "status-pill pill-open" }, getJobStatusLabel(job.status)),
          ),
          createElement("p", null, job.department.name),
          createElement("p", null, job.description),
        ),
        createElement(
          "div",
          { className: "job-prototype-side" },
          createElement(
            "div",
            { className: "job-prototype-metric" },
            createElement("strong", null, job._count.resumes),
            createElement("span", null, "份简历"),
          ),
          createElement(
            Link,
            { href: `/jobs/${job.id}`, className: "secondary-link-button" },
            "查看详情",
          ),
        ),
      ),
    ),
  );
}
