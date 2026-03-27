import { createElement } from "react";
import { canAccessSystemOverview } from "../../../../lib/access/roles";
import { requireDashboardAccess } from "../../../../lib/access/require-dashboard-access";

export const dynamic = "force-dynamic";

const roleCards = [
  {
    role: "ADMIN",
    title: "管理员",
    scope: "负责后台用户、角色权限和系统级配置。",
  },
  {
    role: "HR_MANAGER",
    title: "HR 经理",
    scope: "负责招聘业务统筹、系统总览和报表查看。",
  },
  {
    role: "RECRUITER",
    title: "招聘专员",
    scope: "负责岗位推进、候选人跟进和题库补充。",
  },
  {
    role: "INTERVIEWER",
    title: "面试官",
    scope: "负责面试视角查看和评价提交。",
  },
];

export default async function SystemRolesPage() {
  await requireDashboardAccess(canAccessSystemOverview);

  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, "角色权限"),
        createElement(
          "p",
          { className: "prototype-subtitle" },
          "当前系统支持的角色边界与典型职责说明。",
        ),
      ),
    ),
    createElement(
      "section",
      { className: "candidate-list-grid" },
      ...roleCards.map((card) =>
        createElement(
          "article",
          { key: card.role, className: "candidate-list-card" },
          createElement(
            "div",
            { className: "candidate-list-main" },
            createElement(
              "div",
              { className: "candidate-list-head" },
              createElement("div", { className: "candidate-avatar" }, card.role.slice(0, 1)),
              createElement(
                "div",
                { className: "candidate-list-meta" },
                createElement("div", { className: "candidate-name" }, card.role),
                createElement("div", { className: "candidate-meta" }, card.title),
              ),
            ),
            createElement("div", { className: "candidate-toolbar" }, createElement("span", { className: "surface-card-note" }, card.scope)),
          ),
        ),
      ),
    ),
  );
}
