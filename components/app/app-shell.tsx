import { createElement, type ReactNode } from "react";
import type { Role } from "@prisma/client";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { getSidebarData } from "../../lib/navigation/get-sidebar-data";
import { getRoleLabel } from "../../lib/access/get-role-label";

export async function AppShell({
  children,
  currentUser,
}: {
  children: ReactNode;
  currentUser: {
    name: string | null | undefined;
    email: string | null | undefined;
    role: Role;
  };
}) {
  const { sections } = await getSidebarData(currentUser.role);
  const userName = currentUser.name || currentUser.email || "当前用户";
  const userRoleLabel = getRoleLabel(currentUser.role);
  const showSystemEntry = sections.some((section) => section.title === "系统管理");

  return createElement(
    "div",
    { className: "app-shell" },
    createElement(Sidebar, { sections, userName, userRoleLabel, showSystemEntry }),
    createElement(
      "div",
      { className: "app-shell-main" },
      createElement(Topbar, { showSystemEntry }),
      createElement("div", { className: "app-shell-content" }, children),
    ),
  );
}
