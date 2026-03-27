import { createElement } from "react";
import { canAccessSystemOverview } from "../../../../lib/access/roles";
import { requireDashboardAccess } from "../../../../lib/access/require-dashboard-access";
import { getBusinessPeople } from "../../../../lib/system/get-business-people";

export default async function SystemPeoplePage() {
  await requireDashboardAccess(canAccessSystemOverview);
  const view = await getBusinessPeople();

  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, "业务人员"),
        createElement(
          "p",
          { className: "prototype-subtitle" },
          "查看 HR、招聘专员和面试官等业务角色的当前状态与最后登录信息。",
        ),
      ),
      createElement(
        "div",
        { className: "prototype-header-actions" },
        createElement("span", { className: "neutral-tag" }, `总计 ${view.summary.total}`),
        createElement("span", { className: "neutral-tag" }, `HR ${view.summary.hrManagers}`),
        createElement("span", { className: "neutral-tag" }, `招聘 ${view.summary.recruiters}`),
        createElement("span", { className: "neutral-tag" }, `面试官 ${view.summary.interviewers}`),
      ),
    ),
    createElement(
      "section",
      { className: "candidate-list-grid" },
      ...view.people.map((person) =>
        createElement(
          "article",
          { key: person.id, className: "candidate-list-card" },
          createElement(
            "div",
            { className: "candidate-list-main" },
            createElement(
              "div",
              { className: "candidate-list-head" },
              createElement("div", { className: "candidate-avatar" }, person.name.slice(0, 1)),
              createElement(
                "div",
                { className: "candidate-list-meta" },
                createElement("div", { className: "candidate-name" }, person.name),
                createElement("div", { className: "candidate-meta" }, person.email),
              ),
              createElement(
                "span",
                { className: `status-pill pill-${person.statusTone}` },
                person.statusLabel,
              ),
            ),
            createElement(
              "div",
              { className: "candidate-toolbar" },
              createElement("span", { className: "neutral-tag" }, person.roleLabel),
              createElement("span", { className: "neutral-tag" }, person.departmentLabel),
              createElement("span", { className: "surface-card-note" }, `最后登录 ${person.lastLoginLabel}`),
            ),
          ),
        ),
      ),
    ),
  );
}
