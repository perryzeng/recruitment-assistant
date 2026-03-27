import type { Prisma, ResumeStatus } from "@prisma/client";
import { db } from "../db";

const candidatesInclude = {
  job: {
    include: {
      department: true,
    },
  },
  assignedTo: true,
  interviewer: true,
  uploadedBy: true,
  interviews: {
    orderBy: {
      createdAt: "desc",
    },
  },
} satisfies Prisma.ResumeInclude;

export type CandidateRecord = Prisma.ResumeGetPayload<{
  include: typeof candidatesInclude;
}>;

export type CandidateCard = {
  id: string;
  candidateName: string;
  href: string;
  jobTitle: string;
  departmentName: string;
  matchScore: number | null;
  status: ResumeStatus;
  statusLabel: string;
  assigneeLabel: string;
  uploaderLabel: string;
  uploaderNote: string | null;
  uploadedLabel: string;
  interviewHref: string | null;
  reportHref: string | null;
  salaryHref: string;
};

export type CandidatesViewModel = {
  summary: {
    total: number;
    active: number;
    interviewing: number;
    offers: number;
  };
  cards: CandidateCard[];
};

function getStatusLabel(status: ResumeStatus) {
  const labels: Record<ResumeStatus, string> = {
    PENDING: "待筛选",
    EVALUATING: "AI 评估中",
    SHORTLISTED: "待面试",
    INTERVIEW_1: "一面中",
    INTERVIEW_2: "二面中",
    HR_INTERVIEW: "HR 面试",
    OFFER: "待发 Offer",
    HIRED: "已录用",
    REJECTED: "已淘汰",
  };

  return labels[status];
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

export function buildCandidatesViewModel(candidates: CandidateRecord[]): CandidatesViewModel {
  const sorted = [...candidates].sort((left, right) => {
    const leftScore = left.matchScore ?? -1;
    const rightScore = right.matchScore ?? -1;

    if (rightScore !== leftScore) {
      return rightScore - leftScore;
    }

    return right.uploadedAt.getTime() - left.uploadedAt.getTime();
  });

  return {
    summary: {
      total: sorted.length,
      active: sorted.filter((item) => item.status !== "REJECTED").length,
      interviewing: sorted.filter((item) =>
        ["INTERVIEW_1", "INTERVIEW_2", "HR_INTERVIEW"].includes(item.status),
      ).length,
      offers: sorted.filter((item) => item.status === "OFFER" || item.status === "HIRED").length,
    },
    cards: sorted.map((candidate) => {
      const latestInterview = candidate.interviews[0] ?? null;

      return {
        id: candidate.id,
        candidateName: candidate.candidateName,
        href: `/jobs/${candidate.jobId}/resumes/${candidate.id}`,
        jobTitle: candidate.job.title,
        departmentName: candidate.job.department.name,
        matchScore: candidate.matchScore,
        status: candidate.status,
        statusLabel: getStatusLabel(candidate.status),
        assigneeLabel:
          candidate.assignedTo?.name ?? candidate.interviewer?.name ?? "未分配",
        uploaderLabel: candidate.uploadedBy?.name ?? "未知",
        uploaderNote: candidate.uploaderNote,
        uploadedLabel: formatRelativeLabel(candidate.uploadedAt),
        interviewHref: latestInterview ? `/interview/${latestInterview.token}` : null,
        reportHref: latestInterview ? `/interviews/${latestInterview.token}/report` : null,
        salaryHref: `/hr/resumes/${candidate.id}/salary`,
      };
    }),
  };
}

export async function getCandidates() {
  const candidates = await db.resume.findMany({
    include: candidatesInclude,
  });

  return buildCandidatesViewModel(candidates);
}
