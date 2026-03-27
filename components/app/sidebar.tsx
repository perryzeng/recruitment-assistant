import { createElement } from "react";
import Link from "next/link";
import type { SidebarSection } from "../../lib/navigation/get-sidebar-data";

export function Sidebar({
  sections,
  userName,
  userRoleLabel,
  showSystemEntry = true,
}: {
  sections: SidebarSection[];
  userName: string;
  userRoleLabel: string;
  showSystemEntry?: boolean;
}) {
  const productLabel = showSystemEntry ? "招聘业务 + 系统管理" : "招聘业务工作台";
  const productDescription = showSystemEntry ? "招聘业务 + 系统管理一体化后台" : "招聘业务协作后台";

  return createElement(
    "aside",
    { className: "sidebar" },
    createElement(
      "div",
      { className: "sidebar-header" },
      createElement(
        "div",
        { className: "logo-row" },
        createElement("div", { className: "logo-icon" }, "🎯"),
        createElement(
          "div",
          null,
          createElement("div", { className: "logo-text" }, "招聘助手"),
          createElement("div", { className: "logo-sub" }, productLabel),
        ),
      ),
      createElement(
        "div",
        { className: "user-chip" },
        createElement("div", { className: "user-avatar" }, userName.slice(0, 1)),
        createElement(
          "div",
          null,
          createElement("div", { className: "user-name" }, userName),
          createElement("div", { className: "user-role" }, userRoleLabel),
        ),
      ),
    ),
    createElement(
      "nav",
      { className: "sidebar-nav" },
      ...sections.flatMap((section) => [
        createElement("div", { className: "nav-section", key: `${section.title}-title` }, section.title),
        ...section.items.map((item) =>
          createElement(
            Link,
            {
              key: item.label,
              href: item.href,
              className: "nav-item",
            },
            createElement("span", { className: "nav-icon" }, item.icon),
            createElement("span", null, item.label),
            item.badge
              ? createElement("span", { className: "nav-badge" }, item.badge)
              : null,
          ),
        ),
      ]),
    ),
    createElement("div", { className: "sidebar-footer" }, productDescription),
  );
}
