import { createElement } from "react";
import Link from "next/link";
import { getBusinessOverviewData } from "../../../lib/system/get-business-overview-data";

function StatCard({
  label,
  value,
  trend,
  tone,
}: {
  label: string;
  value: string;
  trend?: string;
  tone: string;
}) {
  return createElement(
    "article",
    { className: "stat-card" },
    createElement("div", { className: `stat-val tone-${tone}` }, value),
    createElement("div", { className: "stat-label" }, label),
    trend ? createElement("div", { className: "stat-trend" }, trend) : null,
  );
}

export default async function BusinessOverviewPage() {
  const view = await getBusinessOverviewData();
  const legacyView = view as typeof view & {
    jobs?: Array<{
      href: string;
      title: string;
      meta: string;
      resumes: string;
      interviews: string;
      status: string;
    }>;
    todos?: Array<{
      href: string;
      text: string;
      time: string;
    }>;
    recruitmentLinks?: Array<{
      href: string;
      label: string;
      description: string;
    }>;
    systemLinks?: Array<{
      href: string;
      label: string;
      description: string;
    }>;
  };
  const jobs =
    Array.isArray(legacyView.jobs)
      ? legacyView.jobs
      : (legacyView.recruitmentLinks ?? []).map((item) => ({
          href: item.href,
          title: item.label,
          meta: item.description,
          resumes: "",
          interviews: "",
          status: "",
        }));
  const todos =
    Array.isArray(legacyView.todos)
      ? legacyView.todos
      : (legacyView.systemLinks ?? []).map((item) => ({
          href: item.href,
          text: item.label,
          time: item.description,
        }));

  return createElement(
    "main",
    { className: "dashboard-shell" },
    createElement(
      "section",
      { className: "surface-card" },
      createElement(
        "div",
        { className: "surface-card-header" },
        createElement(
          "div",
          null,
          createElement("div", { className: "surface-card-title" }, "业务概览"),
          createElement(
            "p",
            { className: "surface-card-note" },
            "查看招聘推进状态、在招岗位和待处理候选人，保留原有业务总览信息架构。",
          ),
        ),
        createElement(Link, { href: "/dashboard", className: "view-all" }, "系统总览"),
      ),
    ),
    createElement(
      "section",
      { className: "stats-grid" },
      ...view.stats.map((stat) =>
        createElement(StatCard, {
          key: stat.label,
          label: stat.label,
          value: stat.value,
          trend: "trend" in stat ? stat.trend : undefined,
          tone: stat.tone,
        }),
      ),
    ),
    createElement(
      "section",
      { className: "dashboard-content-grid" },
      createElement(
        "section",
        { className: "surface-card" },
        createElement(
          "div",
          { className: "surface-card-header" },
          createElement("div", { className: "surface-card-title" }, "岗位列表"),
          createElement(Link, { href: "/jobs", className: "view-all" }, "查看全部"),
        ),
        ...jobs.map((job) =>
          createElement(
            Link,
            { key: job.href, href: job.href, className: "job-row-card" },
            createElement(
              "div",
              { className: "job-row-info" },
              createElement("div", { className: "job-name" }, job.title),
              createElement("div", { className: "job-meta" }, job.meta),
            ),
            createElement(
              "div",
              { className: "job-row-stats" },
              job.resumes
                ? createElement(
                    "div",
                    { className: "mini-stat" },
                    createElement("div", { className: "mini-stat-value" }, job.resumes),
                    createElement("div", { className: "mini-stat-label" }, "简历"),
                  )
                : null,
              job.interviews
                ? createElement(
                    "div",
                    { className: "mini-stat" },
                    createElement("div", { className: "mini-stat-value" }, job.interviews),
                    createElement("div", { className: "mini-stat-label" }, "面试中"),
                  )
                : null,
              job.status
                ? createElement("span", { className: "status-pill pill-open" }, job.status)
                : null,
            ),
          ),
        ),
      ),
      createElement(
        "aside",
        { className: "right-rail" },
        createElement(
          "section",
          { className: "surface-card" },
          createElement(
            "div",
            { className: "surface-card-header" },
            createElement("div", { className: "surface-card-title" }, "待处理"),
          ),
          ...todos.map((todo) =>
            createElement(
              Link,
              { className: "todo-item", key: todo.href, href: todo.href },
              createElement("div", { className: "todo-dot" }),
              createElement("div", { className: "todo-text" }, todo.text),
              createElement("div", { className: "todo-time" }, todo.time),
            ),
          ),
        ),
      ),
    ),
  );
}
