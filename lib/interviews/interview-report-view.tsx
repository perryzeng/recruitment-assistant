import Link from "next/link";
import { createElement } from "react";
import type { InterviewViewModel } from "./get-interview";

function recommendationLabel(value: string | null) {
  switch (value) {
    case "PROCEED":
      return "推进二面";
    case "HOLD":
      return "暂缓";
    case "REJECT":
      return "不推进";
    default:
      return "待定";
  }
}

function formatDimensionLabel(key: string) {
  return (
    {
      technical: "技术能力",
      communication: "沟通表达",
      learning: "学习能力",
      teamwork: "团队协作",
    }[key] ?? key
  );
}

function formatTime(value: string | null) {
  if (!value) {
    return "待完成";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function joinText(values: string[], fallback: string) {
  return values.length ? values.join("；") : fallback;
}

export function InterviewReportView({
  interview,
}: {
  interview: InterviewViewModel;
}) {
  const report = interview.report;
  const recommendation = recommendationLabel(
    report?.recommendation ?? interview.interview.recommendation,
  );

  return createElement(
    "main",
    { className: "report-shell" },
    createElement(
      "header",
      { className: "report-topbar" },
      createElement(
        Link,
        { className: "report-back", href: `/interview/${interview.interview.token}` },
        "‹ AI 面试",
      ),
      createElement(
        "div",
        { className: "report-top-title" },
        `AI 面试报告 · ${interview.resume.candidateName}`,
      ),
      createElement("span", { className: "report-badge" }, report ? "面试完成" : "报告待生成"),
    ),
    createElement(
      "section",
      { className: "report-main" },
      createElement(
        "div",
        { className: "report-left" },
        createElement(
          "article",
          { className: "report-card" },
          createElement(
            "div",
            { className: "report-card-body" },
              createElement(
                "div",
                { className: "candidate-row" },
                createElement("div", { className: "avatar" }, interview.resume.candidateName.slice(0, 1)),
                createElement(
                  "div",
                  { className: "cand-info" },
                createElement("div", { className: "cand-name" }, interview.resume.candidateName),
                createElement(
                  "div",
                  { className: "cand-sub" },
                  `${interview.job.title} · ${formatTime(interview.interview.completedAt)}`,
                ),
              ),
              createElement(
                "div",
                { className: "score-big" },
                createElement("div", { className: "score-num" }, report?.overallScore ?? "—"),
                createElement("div", { className: "score-label" }, "AI 面试总分"),
              ),
            ),
            createElement(
              "div",
              { className: "metrics" },
              createElement(
                "div",
                { className: "metric" },
                createElement(
                  "div",
                  { className: "metric-val", style: { color: "#34c759" } },
                  interview.questions.length,
                ),
                createElement("div", { className: "metric-label" }, "题目数量"),
              ),
              createElement(
                "div",
                { className: "metric" },
                createElement(
                  "div",
                  { className: "metric-val", style: { color: "#ff9500" } },
                  `${interview.interview.tabSwitchCount} 次`,
                ),
                createElement("div", { className: "metric-label" }, "切屏记录"),
              ),
              createElement(
                "div",
                { className: "metric" },
                createElement(
                  "div",
                  { className: "metric-val", style: { color: "#007aff" } },
                  formatTime(interview.interview.startedAt),
                ),
                createElement("div", { className: "metric-label" }, "开始时间"),
              ),
              createElement(
                "div",
                { className: "metric" },
                createElement(
                  "div",
                  { className: "metric-val", style: { color: "#5856d6" } },
                  recommendation,
                ),
                createElement("div", { className: "metric-label" }, "建议"),
              ),
            ),
          ),
        ),
        createElement(
          "article",
          { className: "report-card" },
          createElement("div", { className: "report-card-header" }, "📊 维度评分"),
          createElement(
            "div",
            { className: "report-card-body" },
            createElement(
              "div",
              { className: "dim-list" },
              ...Object.entries(report?.dimensionScores ?? {}).map(([key, score]) =>
                createElement(
                  "div",
                  { className: "dim-row", key },
                  createElement("div", { className: "dim-name" }, formatDimensionLabel(key)),
                  createElement(
                    "div",
                    { className: "dim-bar" },
                    createElement("div", {
                      className: "dim-fill",
                      style: {
                        width: `${score}%`,
                        background: "linear-gradient(90deg,#007aff,#5856d6)",
                      },
                    }),
                  ),
                  createElement("div", { className: "dim-score", style: { color: "#007aff" } }, score),
                ),
              ),
            ),
          ),
        ),
        createElement(
          "article",
          { className: "report-card" },
          createElement("div", { className: "report-card-header" }, "📝 逐题评估"),
          createElement(
            "div",
            { className: "report-card-body report-questions" },
            ...interview.questions.map((question, index) =>
              createElement(
                "div",
                { className: "q-item", key: question.id },
                createElement(
                  "div",
                  { className: "q-top" },
                  createElement("div", { className: "q-num" }, index + 1),
                  createElement(
                    "div",
                    { className: "q-text" },
                    question.isResumeRelated
                      ? createElement("span", { className: "resume-tag" }, "⭐ 简历相关")
                      : null,
                    question.question,
                  ),
                  createElement(
                    "div",
                    {
                      className: `q-score-badge ${question.answer ? "score-high" : "score-mid"}`,
                    },
                    question.answer ? "已作答" : "待回放",
                  ),
                ),
                createElement(
                  "div",
                  { className: "q-answer" },
                  createElement("div", { className: "q-answer-label" }, "候选人回答摘要"),
                  createElement(
                    "div",
                    { className: "q-answer-text" },
                    question.answer ?? "暂无候选人回答记录",
                  ),
                ),
                createElement(
                  "div",
                  { className: "q-comment" },
                  question.relatedResumeExcerpt
                    ? `关联简历片段：${question.relatedResumeExcerpt}`
                    : "该题为通用能力考察。",
                ),
              ),
            ),
          ),
        ),
      ),
      createElement(
        "aside",
        { className: "report-right" },
        createElement(
          "article",
          { className: "report-card" },
          createElement("div", { className: "report-card-header" }, "✨ AI 综合评估"),
          createElement(
            "div",
            { className: "report-card-body" },
            createElement(
              "p",
              { className: "summary-text" },
              interview.resume.aiSummary ?? "暂无 AI 综合评估摘要",
            ),
            createElement(
              "div",
              { className: "pros-cons" },
              createElement(
                "div",
                { className: "point" },
                createElement("span", { className: "point-dot green" }),
                createElement(
                  "span",
                  null,
                  joinText(report?.strengths ?? interview.resume.aiPros, "暂无优势信息"),
                ),
              ),
              createElement(
                "div",
                { className: "point" },
                createElement("span", { className: "point-dot orange" }),
                createElement(
                  "span",
                  null,
                  joinText(report?.weaknesses ?? interview.resume.aiCons, "暂无待确认信息"),
                ),
              ),
            ),
          ),
        ),
        createElement(
          "article",
          { className: "report-card" },
          createElement("div", { className: "report-card-header" }, "⚠️ 风险与异常"),
          createElement(
            "div",
            { className: "report-card-body" },
            ...(report?.anomalies?.length
              ? report.anomalies.map((anomaly) =>
                  createElement(
                    "div",
                    { className: "anomaly-row", key: anomaly },
                    createElement("span", { className: "anomaly-icon" }, "•"),
                    createElement("span", null, anomaly),
                  ),
                )
              : [
                  createElement(
                    "div",
                    { className: "anomaly-row", key: "none" },
                    createElement("span", { className: "anomaly-icon" }, "•"),
                    createElement("span", null, "暂无明显异常"),
                  ),
                ]),
          ),
        ),
        createElement(
          "article",
          { className: "report-card" },
          createElement("div", { className: "report-card-header" }, "👍 推进建议"),
          createElement(
            "div",
            { className: "report-card-body" },
            createElement(
              "div",
              { className: "rec-card proceed" },
              createElement("div", { className: "rec-icon" }, "👍"),
              createElement("div", { className: "rec-title" }, recommendation),
              createElement(
                "div",
                { className: "rec-sub" },
                report
                  ? "综合简历、面试表现和过程数据，系统已生成当前推进建议。"
                  : "当前面试尚未完成，建议稍后刷新查看完整结果。",
              ),
            ),
            createElement(
              "div",
              { className: "action-btns", style: { marginTop: 12 } },
              createElement(
                Link,
                { className: "btn-secondary", href: `/interview/${interview.interview.token}` },
                "查看面试",
              ),
              createElement(
                Link,
                { className: "btn-primary", href: `/jobs/${interview.job.id}` },
                "返回岗位",
              ),
            ),
          ),
        ),
        createElement(
          "article",
          { className: "report-card" },
          createElement("div", { className: "report-card-header" }, "🗂 面试备注"),
          createElement(
            "div",
            { className: "report-card-body" },
            ...(interview.notes.length
              ? interview.notes.map((note) =>
                  createElement(
                    "div",
                    { className: "note-item", key: note.id },
                    createElement("div", { className: "note-stage" }, note.stage),
                    createElement("div", { className: "note-content" }, note.content),
                    createElement(
                      "div",
                      { className: "note-meta" },
                      `${note.authorName} · ${formatTime(note.createdAt)}`,
                    ),
                  ),
                )
              : [
                  createElement(
                    "div",
                    { className: "note-item", key: "none" },
                    createElement("div", { className: "note-content" }, "暂无备注记录"),
                  ),
                ]),
          ),
        ),
      ),
    ),
  );
}

export default InterviewReportView;
