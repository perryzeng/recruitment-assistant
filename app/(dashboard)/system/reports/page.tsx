import { createElement } from "react";
import { canViewSystemReports } from "../../../../lib/access/roles";
import { requireDashboardAccess } from "../../../../lib/access/require-dashboard-access";
import { getSystemReportsData } from "../../../../lib/system/get-system-reports-data";

export default async function SystemReportsPage() {
  await requireDashboardAccess(canViewSystemReports);
  const view = await getSystemReportsData();

  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, "统计报表"),
        createElement(
          "p",
          { className: "prototype-subtitle" },
          "汇总招聘业务和系统管理的核心分布，提供当前可用的只读统计视图。",
        ),
      ),
    ),
    createElement(
      "section",
      { className: "stats-grid" },
      ...view.stats.map((item) =>
        createElement(
          "article",
          { key: item.label, className: "stat-card" },
          createElement("div", { className: `stat-val tone-${item.tone}` }, item.value),
          createElement("div", { className: "stat-label" }, item.label),
          createElement("div", { className: "stat-trend" }, item.trend),
        ),
      ),
    ),
    createElement(
      "section",
      { className: "candidate-list-grid" },
      createElement(
        "article",
        { className: "candidate-list-card" },
        createElement("div", { className: "candidate-name" }, "简历状态分布"),
        ...view.resumeStatusRows.map((item) =>
          createElement(
            "div",
            { key: item.label, className: "candidate-toolbar" },
            createElement("span", { className: "surface-card-note" }, item.label),
            createElement("span", { className: "neutral-tag" }, item.value),
          ),
        ),
      ),
      createElement(
        "article",
        { className: "candidate-list-card" },
        createElement("div", { className: "candidate-name" }, "岗位状态分布"),
        ...view.jobStatusRows.map((item) =>
          createElement(
            "div",
            { key: item.label, className: "candidate-toolbar" },
            createElement("span", { className: "surface-card-note" }, item.label),
            createElement("span", { className: "neutral-tag" }, item.value),
          ),
        ),
      ),
      createElement(
        "article",
        { className: "candidate-list-card" },
        createElement("div", { className: "candidate-name" }, "角色分布"),
        ...view.roleRows.map((item) =>
          createElement(
            "div",
            { key: item.label, className: "candidate-toolbar" },
            createElement("span", { className: "surface-card-note" }, item.label),
            createElement("span", { className: "neutral-tag" }, item.value),
          ),
        ),
      ),
      createElement(
        "article",
        { className: "candidate-list-card" },
        createElement("div", { className: "candidate-name" }, "近 7 天新增"),
        ...view.recentActivityRows.map((item) =>
          createElement(
            "div",
            { key: item.dateLabel, className: "candidate-toolbar" },
            createElement("span", { className: "surface-card-note" }, item.dateLabel),
            createElement(
              "span",
              { className: "surface-card-note" },
              `简历 ${item.resumes} · 面试 ${item.interviews}`,
            ),
          ),
        ),
      ),
    ),
  );
}
