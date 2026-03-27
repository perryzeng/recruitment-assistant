import type { Prisma } from "@prisma/client";

export function readStringList(value: Prisma.JsonValue | null): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );
}

export function getResumeStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: "待筛选",
    EVALUATING: "AI 评估中",
    SHORTLISTED: "待面试",
    INTERVIEW_1: "一面中",
    INTERVIEW_2: "二面中",
    HR_INTERVIEW: "HR 面",
    OFFER: "待发 Offer",
    HIRED: "已录用",
    REJECTED: "已淘汰",
  };

  return labels[status] ?? status;
}

export function getQuestionCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    TECHNICAL: "技术考察",
    MANAGEMENT: "团队管理",
    BEHAVIORAL: "行为能力",
    HR: "HR 评估",
  };

  return labels[category] ?? category;
}

export function getRecommendationLabel(recommendation: string | null | undefined): string {
  const labels: Record<string, string> = {
    PROCEED: "建议推进",
    HOLD: "建议观察",
    REJECT: "建议淘汰",
  };

  if (!recommendation) {
    return "待生成";
  }

  return labels[recommendation] ?? recommendation;
}

export function getFileTypeBadge(fileType: string): string {
  const labels: Record<string, string> = {
    PDF: "PDF",
    DOCX: "Word",
    IMAGE: "图片",
  };

  return labels[fileType] ?? fileType;
}
