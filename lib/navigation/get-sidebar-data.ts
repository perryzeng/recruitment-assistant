import type { Role } from "@prisma/client";
import {
  canAccessSystemOverview,
  canManageSystemUsers,
  canViewSystemReports,
} from "../access/roles";
import { db } from "../db";

export type SidebarSection = {
  title: string;
  items: Array<{
    label: string;
    href: string;
    icon: string;
    badge: string | null;
  }>;
};

export type SidebarData = {
  sections: SidebarSection[];
};

export async function getSidebarData(role: Role): Promise<SidebarData> {
  const [jobCount, candidateCount, interviewCount, systemUserCount] = await Promise.all([
    db.job.count(),
    db.resume.count(),
    db.aiInterview.count(),
    canManageSystemUsers(role) ? db.user.count() : Promise.resolve(0),
  ]);

  const systemItems = [
    canAccessSystemOverview(role)
      ? { label: "系统总览", href: "/dashboard", icon: "🛠", badge: null }
      : null,
    canManageSystemUsers(role)
      ? { label: "后台用户", href: "/system/users", icon: "🧑", badge: String(systemUserCount) }
      : null,
    canAccessSystemOverview(role)
      ? { label: "业务人员", href: "/system/people", icon: "🤝", badge: null }
      : null,
    canAccessSystemOverview(role)
      ? { label: "角色权限", href: "/system/roles", icon: "🔐", badge: null }
      : null,
    canViewSystemReports(role)
      ? { label: "统计报表", href: "/system/reports", icon: "📊", badge: null }
      : null,
    canManageSystemUsers(role)
      ? { label: "系统配置", href: "/system/settings", icon: "⚙️", badge: null }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    sections: [
      {
        title: "招聘业务",
        items: [
          { label: "业务概览", href: "/business-overview", icon: "📈", badge: null },
          { label: "岗位管理", href: "/jobs", icon: "💼", badge: String(jobCount) },
          { label: "候选人管理", href: "/candidates", icon: "👥", badge: String(candidateCount) },
          { label: "面试日程", href: "/schedule", icon: "📅", badge: String(interviewCount) },
        ],
      },
      ...(systemItems.length > 0
        ? [
            {
              title: "系统管理",
              items: systemItems,
            },
          ]
        : []),
    ],
  };
}
