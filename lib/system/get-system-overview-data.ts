import type { UserAuditAction, UserStatus } from "@prisma/client";
import { db } from "../db";

function formatRelativeLabel(date: Date, now = new Date()) {
  const deltaMs = now.getTime() - date.getTime();
  const deltaMinutes = Math.max(1, Math.round(deltaMs / 60_000));

  if (deltaMinutes < 60) {
    return `${deltaMinutes} 分钟前`;
  }

  const deltaHours = Math.round(deltaMinutes / 60);
  if (deltaHours < 24) {
    return `${deltaHours} 小时前`;
  }

  const deltaDays = Math.round(deltaHours / 24);
  return `${deltaDays} 天前`;
}

function formatStatusLabel(status: UserStatus) {
  return status === "ACTIVE" ? "启用中" : "已停用";
}

function formatAuditAction(action: UserAuditAction) {
  switch (action) {
    case "LOGIN":
      return "登录系统";
    case "ENABLE":
      return "启用账号";
    case "DISABLE":
      return "禁用账号";
    case "ROLE_CHANGED":
      return "角色调整";
    case "PASSWORD_RESET":
      return "重置密码";
  }
}

export async function getSystemOverviewData() {
  const [
    totalUsers,
    activeUsers,
    departmentCount,
    openJobCount,
    resumeCount,
    inProgressInterviewCount,
    recentAuditLogs,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({
      where: {
        status: "ACTIVE",
      },
    }),
    db.department.count(),
    db.job.count({
      where: {
        status: "OPEN",
      },
    }),
    db.resume.count(),
    db.aiInterview.count({
      where: {
        status: "IN_PROGRESS",
      },
    }),
    db.userAuditLog.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      include: {
        actorUser: {
          select: {
            name: true,
          },
        },
        targetUser: {
          select: {
            name: true,
            status: true,
          },
        },
      },
    }),
  ]);

  const disabledUsers = Math.max(0, totalUsers - activeUsers);

  return {
    stats: [
      {
        label: "后台用户总数",
        value: String(totalUsers),
        trend: `覆盖 ${departmentCount} 个业务部门`,
        tone: "blue",
      },
      {
        label: "启用账号数",
        value: String(activeUsers),
        trend: `${disabledUsers} 个账号停用`,
        tone: "green",
      },
      {
        label: "在招岗位",
        value: String(openJobCount),
        trend: `${resumeCount} 份候选简历在库`,
        tone: "orange",
      },
      {
        label: "进行中面试",
        value: String(inProgressInterviewCount),
        trend: `${inProgressInterviewCount} 场待持续跟进`,
        tone: "purple",
      },
    ],
    recruitmentTrends: [
      {
        href: "/business-overview",
        label: "招聘经营概览",
        description: "回到业务视角查看岗位、候选人与待处理事项。",
        metric: `岗位 ${openJobCount} · 简历 ${resumeCount} · 面试 ${inProgressInterviewCount}`,
      },
      {
        href: "/jobs",
        label: "岗位管理",
        description: `当前有 ${departmentCount} 个部门参与招聘协作。`,
        metric: `${openJobCount} 个开放岗位`,
      },
      {
        href: "/candidates",
        label: "候选人管理",
        description: "统一查看简历推进、筛选和跟进状态。",
        metric: `${resumeCount} 份候选简历`,
      },
      {
        href: "/schedule",
        label: "面试日程",
        description: "聚合进行中的 AI 面试与后续报告入口。",
        metric: `${inProgressInterviewCount} 场进行中`,
      },
    ],
    recentAccountChanges: recentAuditLogs.map((log) => ({
      id: log.id,
      actorName: log.actorUser?.name ?? "系统",
      targetName: log.targetUser.name,
      targetStatusLabel: formatStatusLabel(log.targetUser.status),
      actionLabel: formatAuditAction(log.action),
      detail: log.detail ?? "暂无补充说明",
      createdAtLabel: formatRelativeLabel(log.createdAt),
    })),
  };
}
