import type { AiInterviewStatus, InterviewRecommendation, Prisma } from "@prisma/client";
import { db } from "../db";

const interviewScheduleInclude = {
  resume: {
    include: {
      assignedTo: true,
      job: {
        include: {
          department: true,
        },
      },
    },
  },
} satisfies Prisma.AiInterviewInclude;

export type InterviewScheduleRecord = Prisma.AiInterviewGetPayload<{
  include: typeof interviewScheduleInclude;
}>;

export type InterviewScheduleCard = {
  id: string;
  candidateName: string;
  jobTitle: string;
  departmentName: string;
  statusLabel: string;
  statusTone: "blue" | "orange" | "green" | "slate";
  ownerLabel: string;
  timeLabel: string;
  interviewHref: string | null;
  reportHref: string | null;
};

export type InterviewScheduleViewModel = {
  summary: {
    total: number;
    pending: number;
    active: number;
    completed: number;
  };
  cards: InterviewScheduleCard[];
};

function getStatusLabel(status: AiInterviewStatus) {
  const labels: Record<AiInterviewStatus, string> = {
    PENDING: "待开始",
    IN_PROGRESS: "进行中",
    COMPLETED: "已完成",
    TERMINATED: "已终止",
  };

  return labels[status];
}

function getStatusTone(
  status: AiInterviewStatus,
  recommendation: InterviewRecommendation | null,
): InterviewScheduleCard["statusTone"] {
  if (status === "COMPLETED" && recommendation === "PROCEED") {
    return "green";
  }

  if (status === "IN_PROGRESS") {
    return "orange";
  }

  if (status === "TERMINATED") {
    return "slate";
  }

  return status === "COMPLETED" ? "green" : "blue";
}

function formatTimeLabel(interview: InterviewScheduleRecord) {
  const basis = interview.completedAt ?? interview.startedAt ?? interview.createdAt;
  const dateText = new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(basis);

  if (interview.status === "COMPLETED") {
    return `${dateText} 已完成`;
  }

  if (interview.status === "IN_PROGRESS") {
    return `${dateText} 进行中`;
  }

  if (interview.status === "TERMINATED") {
    return `${dateText} 已终止`;
  }

  return `${dateText} 发起`;
}

export function buildInterviewScheduleViewModel(
  interviews: InterviewScheduleRecord[],
): InterviewScheduleViewModel {
  const sorted = [...interviews].sort((left, right) => {
    const leftTime =
      left.completedAt?.getTime() ??
      left.startedAt?.getTime() ??
      left.createdAt.getTime();
    const rightTime =
      right.completedAt?.getTime() ??
      right.startedAt?.getTime() ??
      right.createdAt.getTime();

    return rightTime - leftTime;
  });

  return {
    summary: {
      total: sorted.length,
      pending: sorted.filter((item) => item.status === "PENDING").length,
      active: sorted.filter((item) => item.status === "IN_PROGRESS").length,
      completed: sorted.filter((item) => item.status === "COMPLETED").length,
    },
    cards: sorted.map((interview) => ({
      id: interview.id,
      candidateName: interview.resume.candidateName,
      jobTitle: interview.resume.job.title,
      departmentName: interview.resume.job.department.name,
      statusLabel: getStatusLabel(interview.status),
      statusTone: getStatusTone(interview.status, interview.recommendation),
      ownerLabel: interview.resume.assignedTo?.name ?? "未分配",
      timeLabel: formatTimeLabel(interview),
      interviewHref:
        interview.status === "PENDING" || interview.status === "IN_PROGRESS"
          ? `/interview/${interview.token}`
          : null,
      reportHref:
        interview.status === "COMPLETED" ? `/interviews/${interview.token}/report` : null,
    })),
  };
}

export async function getInterviewSchedule() {
  const interviews = await db.aiInterview.findMany({
    include: interviewScheduleInclude,
  });

  return buildInterviewScheduleViewModel(interviews);
}
