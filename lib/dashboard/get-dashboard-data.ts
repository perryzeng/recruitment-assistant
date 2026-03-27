import type { JobStatus, ResumeStatus } from "@prisma/client";
import { db } from "../db";

const interviewingStatuses: ResumeStatus[] = ["INTERVIEW_1", "INTERVIEW_2", "HR_INTERVIEW"];
const pendingActionStatuses: ResumeStatus[] = ["PENDING", "SHORTLISTED", "OFFER"];

type QueriedJob = {
  id: string;
  title: string;
  status: JobStatus;
  createdAt: Date;
  department: {
    name: string;
  };
  _count: {
    resumes: number;
  };
  resumes: Array<{
    status: ResumeStatus;
  }>;
};

type ActionableResume = {
  id: string;
  candidateName: string;
  status: ResumeStatus;
  updatedAt: Date;
  job: {
    id: string;
    title: string;
  };
};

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

function formatJobStatus(status: JobStatus) {
  switch (status) {
    case "OPEN":
      return "招募中";
    case "PAUSED":
      return "已暂停";
    case "CLOSED":
      return "已关闭";
  }
}

function buildTodoText(resume: ActionableResume) {
  switch (resume.status) {
    case "PENDING":
      return `${resume.candidateName}待初筛`;
    case "SHORTLISTED":
      return `${resume.candidateName}待安排面试`;
    case "OFFER":
      return `${resume.candidateName}待发 Offer`;
    default:
      return `${resume.candidateName}待处理`;
  }
}

export function buildDashboardData({
  now = new Date(),
  openJobCount,
  totalResumeCount,
  interviewingCount,
  pendingActionCount,
  jobs,
  actionableResumes,
}: {
  now?: Date;
  openJobCount: number;
  totalResumeCount: number;
  interviewingCount: number;
  pendingActionCount: number;
  jobs: QueriedJob[];
  actionableResumes: ActionableResume[];
}) {
  return {
    stats: [
      {
        label: "在招岗位",
        value: String(openJobCount),
        trend: `${openJobCount} 个开放中`,
        tone: "blue",
      },
      {
        label: "收到简历",
        value: String(totalResumeCount),
        trend: `${totalResumeCount} 份累计简历`,
        tone: "green",
      },
      {
        label: "面试中",
        value: String(interviewingCount),
        trend: `${interviewingCount} 份推进中`,
        tone: "orange",
      },
      {
        label: "待处理",
        value: String(pendingActionCount),
        trend: `${pendingActionCount} 份待人工处理`,
        tone: "purple",
      },
    ],
    jobs: jobs.map((job) => ({
      href: `/jobs/${job.id}`,
      title: job.title,
      meta: `${job.department.name} · 发布于 ${formatRelativeLabel(job.createdAt, now)}`,
      resumes: String(job._count.resumes),
      interviews: String(
        job.resumes.filter((resume) => interviewingStatuses.includes(resume.status)).length,
      ),
      status: formatJobStatus(job.status),
    })),
    todos: actionableResumes.map((resume) => ({
      href: `/jobs/${resume.job.id}/resumes/${resume.id}`,
      text: buildTodoText(resume),
      time: formatRelativeLabel(resume.updatedAt, now),
    })),
  };
}

export async function getDashboardData() {
  const [openJobCount, totalResumeCount, interviewingCount, pendingActionCount, jobs, actionableResumes] =
    await Promise.all([
      db.job.count({ where: { status: "OPEN" } }),
      db.resume.count(),
      db.resume.count({
        where: {
          status: { in: interviewingStatuses },
        },
      }),
      db.resume.count({
        where: {
          status: { in: pendingActionStatuses },
        },
      }),
      db.job.findMany({
        orderBy: { updatedAt: "desc" },
        take: 6,
        include: {
          department: {
            select: {
              name: true,
            },
          },
          _count: {
            select: {
              resumes: true,
            },
          },
          resumes: {
            select: {
              status: true,
            },
          },
        },
      }),
      db.resume.findMany({
        where: {
          status: { in: pendingActionStatuses },
        },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          candidateName: true,
          status: true,
          updatedAt: true,
          job: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
    ]);

  return buildDashboardData({
    openJobCount,
    totalResumeCount,
    interviewingCount,
    pendingActionCount,
    jobs,
    actionableResumes,
  });
}
