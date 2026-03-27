"use client";

import { createElement } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "./sign-out-button";

function getTopbarTitle(pathname: string | null): string {
  if (!pathname) {
    return "工作台";
  }

  const titleByPath = [
    ["/system/settings", "系统配置"],
    ["/system/reports", "统计报表"],
    ["/system/roles", "角色权限"],
    ["/system/people", "业务人员"],
    ["/system/users", "后台用户"],
    ["/business-overview", "业务概览"],
    ["/dashboard", "系统总览"],
    ["/jobs", "岗位管理"],
    ["/candidates", "候选人管理"],
    ["/schedule", "面试日程"],
  ] as const;

  const matched = titleByPath.find(([prefix]) => pathname.startsWith(prefix));

  return matched?.[1] ?? "工作台";
}

export function Topbar({ showSystemEntry = true }: { showSystemEntry?: boolean }) {
  const pathname = usePathname();
  const title = getTopbarTitle(pathname);
  const subtitle = showSystemEntry ? "招聘业务 + 系统管理一体化后台" : "招聘业务协作后台";

  return createElement(
    "header",
    { className: "topbar" },
    createElement(
      "div",
      null,
      createElement("div", { className: "topbar-title" }, title),
      createElement("div", { className: "user-role" }, subtitle),
    ),
    createElement(
      "form",
      { className: "search-wrap", action: "/jobs" },
      createElement("span", { className: "search-icon" }, "⌕"),
      createElement("input", {
        className: "topbar-search",
        placeholder: "搜索岗位名称 / 部门",
        name: "q",
        type: "search",
      }),
      createElement("button", { type: "submit", className: "visually-hidden-input" }, "搜索"),
    ),
    createElement(
      "div",
      { className: "topbar-actions" },
      showSystemEntry
        ? createElement(Link, { className: "topbar-btn", href: "/system/users" }, "查看后台模块")
        : null,
      createElement(Link, { className: "topbar-btn", href: "/jobs/new" }, "+ 发布岗位"),
      createElement(SignOutButton),
    ),
  );
}
