import { createElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobDetail } from "../../../../lib/jobs/get-job-detail";

const pillStyles = {
  green: {
    background: "#e3f5ec",
    color: "#34c759",
  },
  blue: {
    background: "#e5f0ff",
    color: "#007aff",
  },
  orange: {
    background: "#fff3e0",
    color: "#ff9500",
  },
  slate: {
    background: "#eef2f7",
    color: "#6b7280",
  },
  red: {
    background: "#fce4e4",
    color: "#ff3b30",
  },
} as const;

const shellStyle = {
  width: "min(100%, 1120px)",
  margin: "0 auto",
  display: "grid",
  gap: 16,
};

const panelStyle = {
  background: "#fff",
  borderRadius: 18,
  border: "1px solid #e5e5ea",
  boxShadow: "0 14px 30px rgb(15 23 42 / 0.04)",
};

function formatScore(score: number | null) {
  return score === null ? "待评估" : `${score}%`;
}

function resumeCard({
  id,
  href,
  candidateName,
  statusLabel,
  statusTone,
  uploadedLabel,
  matchScoreValue,
  assigneeLabel,
  uploaderLabel,
  uploaderNote,
  tags,
}: {
  id: string;
  href: string;
  candidateName: string;
  statusLabel: string;
  statusTone: keyof typeof pillStyles;
  uploadedLabel: string;
  matchScoreValue: number | null;
  assigneeLabel: string;
  uploaderLabel: string;
  uploaderNote: string | null;
  tags: string[];
}) {
  return createElement(
    Link,
    {
      key: id,
      href,
      style: {
        ...panelStyle,
        padding: 18,
        display: "flex",
        alignItems: "center",
        gap: 14,
        transition: "transform 0.15s ease, box-shadow 0.15s ease",
      },
    },
    createElement(
      "div",
      {
        style: {
          width: 48,
          height: 48,
          borderRadius: 24,
          background:
            statusTone === "green"
              ? "linear-gradient(135deg,#34c759,#30d158)"
              : statusTone === "orange"
                ? "linear-gradient(135deg,#ff9500,#ffb547)"
                : statusTone === "red"
                  ? "linear-gradient(135deg,#ff3b30,#ff7a70)"
                  : "linear-gradient(135deg,#007aff,#5856d6)",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          fontSize: 16,
          fontWeight: 700,
        },
      },
      candidateName.slice(0, 1),
    ),
    createElement(
      "div",
      { style: { flex: 1, minWidth: 0 } },
      createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } },
        createElement(
          "span",
          { style: { fontSize: 16, fontWeight: 700, color: "#1c1c1e" } },
          candidateName,
        ),
        createElement(
          "span",
          { className: "status-pill", style: pillStyles[statusTone] },
          statusLabel,
        ),
      ),
      createElement(
        "div",
        { style: { marginTop: 4, color: "#8e8e93", fontSize: 12 } },
        `${uploadedLabel} · 上传人 ${uploaderLabel}`,
      ),
      uploaderNote
        ? createElement(
            "div",
            { style: { marginTop: 4, color: "#6b7280", fontSize: 12, lineHeight: 1.5 } },
            `备注：${uploaderNote}`,
          )
        : null,
      createElement(
        "div",
        { style: { marginTop: 6, color: "#3a3a3c", fontSize: 12, lineHeight: 1.6 } },
        tags.join(" / "),
      ),
    ),
    createElement(
      "div",
      { style: { textAlign: "center", minWidth: 78 } },
      createElement(
        "div",
        {
          style: {
            fontSize: 24,
            fontWeight: 800,
            color:
              statusTone === "green"
                ? "#34c759"
                : statusTone === "orange"
                  ? "#ff9500"
                  : statusTone === "red"
                    ? "#ff3b30"
                    : "#007aff",
          },
        },
        formatScore(matchScoreValue),
      ),
      createElement("div", { style: { fontSize: 11, color: "#8e8e93" } }, "匹配度"),
      createElement(
        "div",
        {
          style: {
            width: 54,
            height: 4,
            margin: "4px auto 0",
            borderRadius: 999,
            background: "#e5e5ea",
            overflow: "hidden",
          },
        },
        createElement("div", {
          style: {
            width: `${matchScoreValue ?? 0}%`,
            height: "100%",
            borderRadius: 999,
            background:
              statusTone === "green"
                ? "#34c759"
                : statusTone === "orange"
                  ? "#ff9500"
                  : statusTone === "red"
                    ? "#ff3b30"
                    : "#007aff",
          },
        }),
      ),
    ),
    createElement(
      "div",
      { style: { textAlign: "center", minWidth: 72 } },
      createElement(
        "div",
        { style: { fontSize: 13, color: "#1c1c1e", fontWeight: 600 } },
        assigneeLabel,
      ),
      createElement("div", { style: { fontSize: 11, color: "#8e8e93" } }, "跟进人"),
    ),
    createElement("div", { style: { color: "#c7c7cc", fontSize: 22 } }, "›"),
  );
}

function filterChip({
  label,
  count,
  tone,
  href,
  active,
}: {
  label: string;
  count: number;
  tone: "green" | "blue" | "orange" | "slate";
  href: string;
  active: boolean;
}) {
  return createElement(
    Link,
    {
      href,
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        minHeight: 28,
        padding: "0 12px",
        borderRadius: 999,
        background: active ? "#007aff" : tone === "blue" ? "#e5f0ff" : "#f2f2f7",
        color: active ? "#fff" : "#3a3a3c",
        fontSize: 12,
        fontWeight: 600,
      },
    },
    `${label} ${count}`,
  );
}

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ filter?: string }>;
}) {
  const { id } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const activeFilter =
    resolvedSearchParams?.filter === "screening" ||
    resolvedSearchParams?.filter === "interviewing" ||
    resolvedSearchParams?.filter === "rejected"
      ? resolvedSearchParams.filter
      : "all";
  const detail = await getJobDetail(id, activeFilter);

  if (!detail) {
    notFound();
  }

  return createElement(
    "main",
    { style: shellStyle },
    createElement(
      "section",
      {
        id: "job-summary",
        style: {
          ...panelStyle,
          padding: 20,
          display: "flex",
          gap: 20,
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
        },
      },
      createElement(
        "div",
        { style: { display: "grid", gap: 10, minWidth: 0, flex: "1 1 520px" } },
        createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" } },
          createElement(
            "h1",
            {
              style: {
                margin: 0,
                fontSize: 28,
                lineHeight: 1.1,
                letterSpacing: "-0.04em",
              },
            },
            detail.job.title,
          ),
          createElement(
            "span",
            { className: "status-pill", style: pillStyles[detail.job.statusTone] },
            detail.job.statusLabel,
          ),
        ),
        createElement(
          "div",
          { style: { color: "#8e8e93", fontSize: 13 } },
          `${detail.job.departmentName} · 创建人 ${detail.job.creatorName} · ${detail.job.createdLabel}`,
        ),
        createElement(
          "p",
          { style: { margin: 0, color: "#1c1c1e", fontSize: 15, lineHeight: 1.7 } },
          detail.job.description,
        ),
        createElement(
          "div",
          {
            style: {
              padding: "12px 14px",
              borderRadius: 14,
              background: "#f9f9f9",
              color: "#3a3a3c",
              fontSize: 13,
              lineHeight: 1.6,
            },
          },
          createElement(
            "div",
            { style: { fontSize: 12, color: "#8e8e93", marginBottom: 4 } },
            "任职要求",
          ),
          createElement("div", null, detail.job.requirements),
        ),
      ),
      createElement(
        "div",
        { style: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" } },
        createElement(
          Link,
          {
            href: "#job-summary",
            style: {
              minHeight: 40,
              padding: "0 14px",
              borderRadius: 10,
              display: "inline-flex",
              alignItems: "center",
              background: "#f2f2f7",
              color: "#3a3a3c",
              fontSize: 14,
              fontWeight: 600,
            },
          },
          "岗位详情",
        ),
        createElement(
          Link,
          {
            href: detail.job.uploadHref,
            style: {
              minHeight: 40,
              padding: "0 16px",
              borderRadius: 10,
              display: "inline-flex",
              alignItems: "center",
              background: "#007aff",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
            },
          },
          "上传简历",
        ),
      ),
    ),
    createElement(
      "section",
      {
        style: {
          ...panelStyle,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        },
      },
      createElement("span", { style: { color: "#8e8e93", fontSize: 13 } }, "筛选："),
      ...detail.filters.map((filter) =>
        filterChip({
          label: filter.label,
          count: filter.count,
          tone: filter.tone,
          href: filter.href,
          active: filter.active,
        }),
      ),
      createElement(
        "div",
        { style: { marginLeft: "auto", color: "#8e8e93", fontSize: 13 } },
        "按匹配度排序",
      ),
    ),
    createElement(
      "section",
      { style: { display: "grid", gap: 10 } },
      detail.cards.length === 0
        ? createElement(
            "div",
            {
              style: {
                ...panelStyle,
                padding: 24,
                display: "grid",
                gap: 10,
              },
            },
            createElement(
              "div",
              { style: { fontSize: 18, fontWeight: 700, color: "#1c1c1e" } },
              "暂无简历",
            ),
            createElement(
              "div",
              { style: { color: "#6b7280", fontSize: 14, lineHeight: 1.6 } },
              "使用上传页导入候选人简历，系统会自动提取文本并生成 AI 分析。",
            ),
            createElement(
              Link,
              {
                href: detail.job.uploadHref,
                style: {
                  minHeight: 40,
                  width: "fit-content",
                  padding: "0 16px",
                  borderRadius: 10,
                  display: "inline-flex",
                  alignItems: "center",
                  background: "#007aff",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                },
              },
              "上传简历",
            ),
          )
        : detail.cards.map((card) =>
            resumeCard({
              id: card.id,
              href: card.href,
              candidateName: card.candidateName,
              statusLabel: card.statusLabel,
              statusTone: card.statusTone,
              uploadedLabel: card.uploadedLabel,
              matchScoreValue: card.matchScoreValue,
              assigneeLabel: card.assigneeLabel,
              uploaderLabel: card.uploaderLabel,
              uploaderNote: card.uploaderNote,
              tags: card.tags,
            }),
          ),
    ),
  );
}
