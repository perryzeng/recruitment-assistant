import { createElement } from "react";
import { canManageSystemUsers } from "../../../../lib/access/roles";
import { requireDashboardAccess } from "../../../../lib/access/require-dashboard-access";
import { getSystemSettingsData } from "../../../../lib/system/get-system-settings-data";

export default async function SystemSettingsPage() {
  await requireDashboardAccess(canManageSystemUsers);
  const view = await getSystemSettingsData();

  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, "系统配置"),
        createElement(
          "p",
          { className: "prototype-subtitle" },
          "当前页面只展示运行中的配置状态和系统规则，不提供在线修改入口。",
        ),
      ),
      createElement("span", { className: "neutral-tag" }, "只读视图"),
    ),
    createElement(
      "section",
      { className: "stats-grid" },
      ...view.summary.map((item) =>
        createElement(
          "article",
          { key: item.label, className: "stat-card" },
          createElement("div", { className: `stat-val tone-${item.tone}` }, item.value),
          createElement("div", { className: "stat-label" }, item.label),
        ),
      ),
    ),
    createElement(
      "section",
      { className: "candidate-list-grid" },
      createElement(
        "article",
        { className: "candidate-list-card" },
        createElement("div", { className: "candidate-name" }, "运行配置"),
        ...view.runtimeRows.map((item) =>
          createElement(
            "div",
            { key: item.label, className: "candidate-toolbar" },
            createElement("span", { className: "surface-card-note" }, item.label),
            createElement("span", { className: "surface-card-note" }, item.value),
          ),
        ),
      ),
      createElement(
        "article",
        { className: "candidate-list-card" },
        createElement("div", { className: "candidate-name" }, "系统规则"),
        ...view.ruleRows.map((item) =>
          createElement(
            "div",
            { key: item.label, className: "candidate-toolbar" },
            createElement("span", { className: "surface-card-note" }, item.label),
            createElement("span", { className: "surface-card-note" }, item.value),
          ),
        ),
      ),
    ),
  );
}
