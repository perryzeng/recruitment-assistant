import { createElement } from "react";
import Link from "next/link";
import { canAccessSystemOverview } from "../../../lib/access/roles";
import { requireDashboardAccess } from "../../../lib/access/require-dashboard-access";
import { getSystemOverviewData } from "../../../lib/system/get-system-overview-data";

function StatCard({
  label,
  value,
  trend,
  tone,
}: {
  label: string;
  value: string;
  trend: string;
  tone: string;
}) {
  return createElement(
    "article",
    { className: "stat-card" },
    createElement("div", { className: `stat-val tone-${tone}` }, value),
    createElement("div", { className: "stat-label" }, label),
    createElement("div", { className: "stat-trend" }, trend),
  );
}

export default async function DashboardPage() {
  await requireDashboardAccess(canAccessSystemOverview);
  const data = await getSystemOverviewData();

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
          createElement("div", { className: "surface-card-title" }, "系统总览"),
          createElement(
            "p",
            { className: "surface-card-note" },
            "聚焦后台账号治理、部门协同和招聘经营的实时状态。",
          ),
        ),
        createElement(Link, { href: "/system/users", className: "view-all" }, "查看账号"),
      ),
    ),
    createElement(
      "section",
      { className: "stats-grid" },
      ...data.stats.map((stat) =>
        createElement(StatCard, {
          key: stat.label,
          label: stat.label,
          value: stat.value,
          trend: stat.trend,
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
          createElement("div", { className: "surface-card-title" }, "招聘经营趋势"),
          createElement(Link, { href: "/business-overview", className: "view-all" }, "业务概览"),
        ),
        ...data.recruitmentTrends.map((item) =>
          createElement(
            Link,
            {
              key: item.href,
              href: item.href,
              className: "job-row-card",
            },
            createElement(
              "div",
              { className: "job-row-info" },
              createElement("div", { className: "job-name" }, item.label),
              createElement("div", { className: "job-meta" }, item.description),
            ),
            createElement("div", { className: "mini-stat-value" }, item.metric),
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
            createElement("div", { className: "surface-card-title" }, "最近账号变更"),
          ),
          ...data.recentAccountChanges.map((change) =>
            createElement(
              "article",
              { className: "todo-item", key: change.id },
              createElement("div", { className: "todo-dot" }),
              createElement(
                "div",
                { className: "todo-text" },
                createElement(
                  "div",
                  null,
                  `${change.actorName} · ${change.actionLabel} · ${change.targetName}`,
                ),
                createElement(
                  "div",
                  { className: "surface-card-note" },
                  `${change.targetStatusLabel} · ${change.detail}`,
                ),
              ),
              createElement("div", { className: "todo-time" }, change.createdAtLabel),
            ),
          ),
        ),
      ),
    ),
  );
}
