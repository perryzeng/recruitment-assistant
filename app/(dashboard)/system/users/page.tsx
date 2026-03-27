import { createElement } from "react";
import { canManageSystemUsers } from "../../../../lib/access/roles";
import { requireDashboardAccess } from "../../../../lib/access/require-dashboard-access";
import { getSystemUsers } from "../../../../lib/system/get-system-users";
import { SystemUserStatusButton } from "../../../../components/system/system-user-status-button";

export default async function SystemUsersPage() {
  await requireDashboardAccess(canManageSystemUsers);
  const view = await getSystemUsers();

  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, "后台用户"),
        createElement(
          "p",
          { className: "prototype-subtitle" },
          "查看后台账号、角色、启用状态和最后登录时间，并支持最小状态切换。",
        ),
      ),
      createElement(
        "div",
        { className: "prototype-header-actions" },
        createElement("span", { className: "neutral-tag" }, `总计 ${view.summary.total}`),
        createElement("span", { className: "neutral-tag" }, `启用 ${view.summary.active}`),
        createElement("span", { className: "neutral-tag" }, `禁用 ${view.summary.disabled}`),
      ),
    ),
    createElement(
      "section",
      { className: "candidate-list-grid" },
      ...view.users.map((user) =>
        createElement(
          "article",
          { key: user.id, className: "candidate-list-card" },
          createElement(
            "div",
            { className: "candidate-list-main" },
            createElement(
              "div",
              { className: "candidate-list-head" },
              createElement("div", { className: "candidate-avatar" }, user.name.slice(0, 1)),
              createElement(
                "div",
                { className: "candidate-list-meta" },
                createElement("div", { className: "candidate-name" }, user.name),
                createElement("div", { className: "candidate-meta" }, user.email),
              ),
              createElement(
                "span",
                { className: `status-pill pill-${user.statusTone}` },
                user.statusLabel,
              ),
            ),
            createElement(
              "div",
              { className: "candidate-toolbar" },
              createElement("span", { className: "neutral-tag" }, user.roleLabel),
              createElement("span", { className: "surface-card-note" }, `最后登录 ${user.lastLoginLabel}`),
            ),
          ),
          createElement(
            "div",
            { className: "candidate-action-grid" },
            createElement(SystemUserStatusButton, {
              userId: user.id,
              nextStatus: user.nextStatus,
              nextStatusLabel: user.nextStatusLabel,
            }),
          ),
        ),
      ),
    ),
  );
}
