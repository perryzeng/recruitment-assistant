import { db } from "../db";

type ResumeStatusCount = {
  status:
    | "PENDING"
    | "EVALUATING"
    | "SHORTLISTED"
    | "INTERVIEW_1"
    | "INTERVIEW_2"
    | "HR_INTERVIEW"
    | "OFFER"
    | "HIRED"
    | "REJECTED";
  count: number;
};

type JobStatusCount = {
  status: "OPEN" | "PAUSED" | "CLOSED";
  count: number;
};

type RoleCount = {
  role: "ADMIN" | "HR_MANAGER" | "RECRUITER" | "INTERVIEWER";
  count: number;
};

type ReportsInput = {
  openJobCount: number;
  resumeCount: number;
  interviewCount: number;
  userCount: number;
  resumeStatusCounts: ResumeStatusCount[];
  jobStatusCounts: JobStatusCount[];
  roleCounts: RoleCount[];
  recentResumeDates: Date[];
  recentInterviewDates: Date[];
  now?: Date;
};

function getResumeStatusLabel(status: ResumeStatusCount["status"]) {
  switch (status) {
    case "PENDING":
      return "待处理";
    case "EVALUATING":
      return "评估中";
    case "SHORTLISTED":
      return "已入围";
    case "INTERVIEW_1":
      return "一面中";
    case "INTERVIEW_2":
      return "二面中";
    case "HR_INTERVIEW":
      return "HR 面";
    case "OFFER":
      return "Offer 阶段";
    case "HIRED":
      return "已录用";
    case "REJECTED":
      return "已淘汰";
  }
}

function getJobStatusLabel(status: JobStatusCount["status"]) {
  switch (status) {
    case "OPEN":
      return "招募中";
    case "PAUSED":
      return "已暂停";
    case "CLOSED":
      return "已关闭";
  }
}

function getRoleLabel(role: RoleCount["role"]) {
  switch (role) {
    case "ADMIN":
      return "管理员";
    case "HR_MANAGER":
      return "HR 经理";
    case "RECRUITER":
      return "招聘专员";
    case "INTERVIEWER":
      return "面试官";
  }
}

function toUtcDayKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function formatUtcMonthDay(value: Date) {
  return `${value.getUTCMonth() + 1}/${value.getUTCDate()}`;
}

function buildRecentActivityRows(input: Pick<ReportsInput, "recentResumeDates" | "recentInterviewDates" | "now">) {
  const now = input.now ?? new Date();
  const resumeCounts = new Map<string, number>();
  const interviewCounts = new Map<string, number>();

  for (const value of input.recentResumeDates) {
    const key = toUtcDayKey(value);
    resumeCounts.set(key, (resumeCounts.get(key) ?? 0) + 1);
  }

  for (const value of input.recentInterviewDates) {
    const key = toUtcDayKey(value);
    interviewCounts.set(key, (interviewCounts.get(key) ?? 0) + 1);
  }

  return Array.from({ length: 7 }, (_, index) => {
    const value = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - index),
    );
    const key = toUtcDayKey(value);

    return {
      dateLabel: formatUtcMonthDay(value),
      resumes: String(resumeCounts.get(key) ?? 0),
      interviews: String(interviewCounts.get(key) ?? 0),
    };
  });
}

export function buildSystemReportsData(input: ReportsInput) {
  const inactiveJobCount = input.jobStatusCounts
    .filter((item) => item.status !== "OPEN")
    .reduce((sum, item) => sum + item.count, 0);

  return {
    stats: [
      {
        label: "在招岗位",
        value: String(input.openJobCount),
        trend: `${inactiveJobCount} 个岗位暂停或关闭`,
        tone: "blue",
      },
      {
        label: "简历总数",
        value: String(input.resumeCount),
        trend: `${input.resumeStatusCounts.length} 个状态分布已统计`,
        tone: "green",
      },
      {
        label: "AI 面试总数",
        value: String(input.interviewCount),
        trend: `近 7 天 ${input.recentInterviewDates.length} 场新增`,
        tone: "orange",
      },
      {
        label: "后台用户总数",
        value: String(input.userCount),
        trend: `${input.roleCounts.length} 类角色参与协作`,
        tone: "purple",
      },
    ],
    resumeStatusRows: input.resumeStatusCounts.map((item) => ({
      label: getResumeStatusLabel(item.status),
      value: String(item.count),
    })),
    jobStatusRows: input.jobStatusCounts.map((item) => ({
      label: getJobStatusLabel(item.status),
      value: String(item.count),
    })),
    roleRows: input.roleCounts.map((item) => ({
      label: getRoleLabel(item.role),
      value: String(item.count),
    })),
    recentActivityRows: buildRecentActivityRows(input),
  };
}

export async function getSystemReportsData() {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 6);
  since.setUTCHours(0, 0, 0, 0);

  const [
    openJobCount,
    resumeCount,
    interviewCount,
    userCount,
    resumeStatusGrouped,
    jobStatusGrouped,
    roleGrouped,
    recentResumes,
    recentInterviews,
  ] = await Promise.all([
    db.job.count({ where: { status: "OPEN" } }),
    db.resume.count(),
    db.aiInterview.count(),
    db.user.count(),
    db.resume.groupBy({
      by: ["status"],
      _count: {
        _all: true,
      },
      orderBy: {
        status: "asc",
      },
    }),
    db.job.groupBy({
      by: ["status"],
      _count: {
        _all: true,
      },
      orderBy: {
        status: "asc",
      },
    }),
    db.user.groupBy({
      by: ["role"],
      _count: {
        _all: true,
      },
      orderBy: {
        role: "asc",
      },
    }),
    db.resume.findMany({
      where: {
        uploadedAt: {
          gte: since,
        },
      },
      select: {
        uploadedAt: true,
      },
    }),
    db.aiInterview.findMany({
      where: {
        createdAt: {
          gte: since,
        },
      },
      select: {
        createdAt: true,
      },
    }),
  ]);

  return buildSystemReportsData({
    openJobCount,
    resumeCount,
    interviewCount,
    userCount,
    resumeStatusCounts: resumeStatusGrouped.map((item) => ({
      status: item.status,
      count: item._count._all,
    })),
    jobStatusCounts: jobStatusGrouped.map((item) => ({
      status: item.status,
      count: item._count._all,
    })),
    roleCounts: roleGrouped.map((item) => ({
      role: item.role,
      count: item._count._all,
    })),
    recentResumeDates: recentResumes.map((item) => item.uploadedAt),
    recentInterviewDates: recentInterviews.map((item) => item.createdAt),
  });
}
