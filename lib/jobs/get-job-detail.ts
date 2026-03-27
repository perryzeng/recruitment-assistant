import type { Prisma, ResumeStatus } from "@prisma/client";
import { db } from "../db";

const jobDetailInclude = {
  department: true,
  createdBy: {
    select: {
      name: true,
      email: true,
    },
  },
  resumes: {
    include: {
      assignedTo: {
        select: {
          name: true,
        },
      },
      interviewer: {
        select: {
          name: true,
        },
      },
      uploadedBy: {
        select: {
          name: true,
        },
      },
    },
  },
} satisfies Prisma.JobInclude;

export type JobDetailRecord = Prisma.JobGetPayload<{
  include: typeof jobDetailInclude;
}>;

export type JobDetailCard = {
  id: string;
  href: string;
  candidateName: string;
  statusLabel: string;
  statusTone: "green" | "blue" | "orange" | "slate" | "red";
  status: ResumeStatus;
  matchScoreLabel: string;
  matchScoreValue: number | null;
  assigneeLabel: string;
  uploaderLabel: string;
  uploaderNote: string | null;
  uploadedLabel: string;
  tags: string[];
};

export type JobDetailFilterKey =
  | "all"
  | "screening"
  | "interviewing"
  | "rejected";

export type JobDetailViewModel = {
  job: {
    id: string;
    title: string;
    description: string;
    requirements: string;
    statusLabel: string;
    statusTone: "green" | "blue" | "orange" | "slate";
    departmentName: string;
    creatorName: string;
    createdLabel: string;
    totalResumes: number;
    uploadHref: string;
  };
  filters: Array<{
    key: JobDetailFilterKey;
    label: string;
    count: number;
    tone: "green" | "blue" | "orange" | "slate";
    href: string;
    active: boolean;
  }>;
  cards: JobDetailCard[];
};

const skillKeywords = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Vue3",
  "Vue",
  "Webpack",
  "CSS",
  "性能优化",
  "架构",
  "团队管理",
];

const screeningStatuses: ResumeStatus[] = [
  "PENDING",
  "EVALUATING",
  "SHORTLISTED",
];

const interviewingStatuses: ResumeStatus[] = [
  "INTERVIEW_1",
  "INTERVIEW_2",
  "HR_INTERVIEW",
  "OFFER",
];

function statusLabel(status: ResumeStatus) {
  switch (status) {
    case "PENDING":
      return "待筛选";
    case "EVALUATING":
      return "AI 评估中";
    case "SHORTLISTED":
      return "待面试";
    case "INTERVIEW_1":
      return "一面中";
    case "INTERVIEW_2":
      return "二面中";
    case "HR_INTERVIEW":
      return "HR 面试";
    case "OFFER":
      return "待发 Offer";
    case "HIRED":
      return "已录用";
    case "REJECTED":
      return "已淘汰";
    default:
      return "处理中";
  }
}

function statusTone(status: ResumeStatus): JobDetailCard["statusTone"] {
  switch (status) {
    case "INTERVIEW_1":
    case "INTERVIEW_2":
    case "HR_INTERVIEW":
      return "orange";
    case "REJECTED":
      return "red";
    case "OFFER":
    case "HIRED":
      return "green";
    case "EVALUATING":
      return "blue";
    default:
      return "slate";
  }
}

function jobStatusLabel(status: string) {
  switch (status) {
    case "OPEN":
      return "招募中";
    case "PAUSED":
      return "已暂停";
    case "CLOSED":
      return "已关闭";
    default:
      return status;
  }
}

function jobStatusTone(status: string): JobDetailViewModel["job"]["statusTone"] {
  switch (status) {
    case "OPEN":
      return "green";
    case "PAUSED":
      return "orange";
    case "CLOSED":
      return "slate";
    default:
      return "green";
  }
}

function formatRelativeLabel(date: Date) {
  const deltaMs = Date.now() - date.getTime();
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

function extractTags(...parts: Array<string | null | undefined>) {
  const text = parts.filter(Boolean).join(" ");
  const tags = skillKeywords.filter((keyword) => text.includes(keyword));

  return tags.length > 0 ? tags.slice(0, 4) : ["综合匹配"];
}

function compareResumeDates(left: { matchScore: number | null; uploadedAt: Date }, right: { matchScore: number | null; uploadedAt: Date }) {
  const leftScore = left.matchScore ?? -1;
  const rightScore = right.matchScore ?? -1;

  if (rightScore !== leftScore) {
    return rightScore - leftScore;
  }

  return right.uploadedAt.getTime() - left.uploadedAt.getTime();
}

function buildFilterHref(jobId: string, filter: JobDetailFilterKey) {
  return filter === "all" ? `/jobs/${jobId}` : `/jobs/${jobId}?filter=${filter}`;
}

function matchesFilter(status: ResumeStatus, filter: JobDetailFilterKey) {
  switch (filter) {
    case "screening":
      return screeningStatuses.includes(status);
    case "interviewing":
      return interviewingStatuses.includes(status);
    case "rejected":
      return status === "REJECTED";
    default:
      return true;
  }
}

export function buildJobDetailViewModel(
  job: JobDetailRecord,
  activeFilter: JobDetailFilterKey = "all",
): JobDetailViewModel {
  const cards = [...job.resumes]
    .sort(compareResumeDates)
    .map((resume) => ({
      id: resume.id,
      href: `/jobs/${job.id}/resumes/${resume.id}`,
      candidateName: resume.candidateName,
      status: resume.status,
      statusLabel: statusLabel(resume.status),
      statusTone: statusTone(resume.status),
      matchScoreValue: resume.matchScore,
      matchScoreLabel:
        resume.matchScore === null ? "待评估" : `${resume.matchScore}%`,
      assigneeLabel:
        resume.assignedTo?.name ?? resume.interviewer?.name ?? "未分配",
      uploaderLabel: resume.uploadedBy?.name ?? "未知",
      uploaderNote: resume.uploaderNote,
      uploadedLabel: formatRelativeLabel(resume.uploadedAt),
      tags: extractTags(
        resume.extractedText,
        typeof resume.aiSummary === "string" ? resume.aiSummary : null,
        job.requirements,
        job.title,
      ),
    }))
    .filter((resume) => matchesFilter(resume.status, activeFilter));

  const filters = [
    {
      key: "all" as const,
      label: "全部",
      count: job.resumes.length,
      tone: "blue" as const,
    },
    {
      key: "screening" as const,
      label: "待筛选",
      count: job.resumes.filter((resume) =>
        screeningStatuses.includes(resume.status),
      ).length,
      tone: "green" as const,
    },
    {
      key: "interviewing" as const,
      label: "面试中",
      count: job.resumes.filter((resume) =>
        interviewingStatuses.includes(resume.status),
      ).length,
      tone: "orange" as const,
    },
    {
      key: "rejected" as const,
      label: "已淘汰",
      count: job.resumes.filter((resume) => resume.status === "REJECTED")
        .length,
      tone: "slate" as const,
    },
  ].map((filter) => ({
    ...filter,
    href: buildFilterHref(job.id, filter.key),
    active: filter.key === activeFilter,
  }));

  return {
    job: {
      id: job.id,
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      statusLabel: jobStatusLabel(job.status),
      statusTone: jobStatusTone(job.status),
      departmentName: job.department.name,
      creatorName: job.createdBy.name,
      createdLabel: formatRelativeLabel(job.createdAt),
      totalResumes: cards.length,
      uploadHref: `/jobs/${job.id}/resumes/upload`,
    },
    filters,
    cards,
  };
}

export async function getJobDetail(
  jobId: string,
  activeFilter: JobDetailFilterKey = "all",
) {
  const job = await db.job.findUnique({
    where: { id: jobId },
    include: jobDetailInclude,
  });

  return job ? buildJobDetailViewModel(job, activeFilter) : null;
}
