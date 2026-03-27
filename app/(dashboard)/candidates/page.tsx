import { createElement } from "react";
import Link from "next/link";
import { getCandidates } from "../../../lib/candidates/get-candidates";
import { DeleteResumeButton } from "../../../components/resumes/delete-resume-button";

export default async function CandidatesPage() {
  const view = await getCandidates();

  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, "候选人"),
        createElement(
          "p",
          { className: "prototype-subtitle" },
          "按匹配度聚合所有候选人，直接进入简历详情、AI 面试、报告和人资谈薪。",
        ),
      ),
      createElement(
        "div",
        { className: "prototype-header-actions" },
        createElement("span", { className: "neutral-tag" }, `总候选人 ${view.summary.total}`),
        createElement("span", { className: "neutral-tag" }, `面试中 ${view.summary.interviewing}`),
        createElement("span", { className: "neutral-tag" }, `Offer / 已录用 ${view.summary.offers}`),
      ),
    ),
    createElement(
      "section",
      { className: "stats-grid" },
      createElement(
        "article",
        { className: "stat-card" },
        createElement("div", { className: "stat-val tone-blue" }, view.summary.total),
        createElement("div", { className: "stat-label" }, "候选人总数"),
        createElement("div", { className: "stat-trend" }, "跨岗位统一查看"),
      ),
      createElement(
        "article",
        { className: "stat-card" },
        createElement("div", { className: "stat-val tone-green" }, view.summary.active),
        createElement("div", { className: "stat-label" }, "活跃候选人"),
        createElement("div", { className: "stat-trend" }, "未淘汰"),
      ),
      createElement(
        "article",
        { className: "stat-card" },
        createElement("div", { className: "stat-val tone-orange" }, view.summary.interviewing),
        createElement("div", { className: "stat-label" }, "面试中"),
        createElement("div", { className: "stat-trend" }, "一面 / 二面 / HR"),
      ),
      createElement(
        "article",
        { className: "stat-card" },
        createElement("div", { className: "stat-val tone-purple" }, view.summary.offers),
        createElement("div", { className: "stat-label" }, "Offer / 已录用"),
        createElement("div", { className: "stat-trend" }, "已进入收口阶段"),
      ),
    ),
    createElement(
      "section",
      { className: "candidate-list-grid" },
      ...view.cards.map((candidate) =>
        createElement(
          "article",
          { key: candidate.id, className: "candidate-list-card" },
          createElement(
            "div",
            { className: "candidate-list-main" },
            createElement(
              "div",
              { className: "candidate-list-head" },
              createElement("div", { className: "candidate-avatar" }, candidate.candidateName.slice(0, 1)),
              createElement(
                "div",
                { className: "candidate-list-meta" },
                createElement("div", { className: "candidate-name" }, candidate.candidateName),
                createElement(
                  "div",
                  { className: "candidate-meta" },
                  `${candidate.jobTitle} · ${candidate.departmentName}`,
                ),
              ),
              createElement(
                "div",
                { className: "candidate-score" },
                createElement(
                  "div",
                  { className: "candidate-score-num" },
                  candidate.matchScore === null ? "--" : `${candidate.matchScore}%`,
                ),
                createElement("div", { className: "candidate-score-label" }, "匹配度"),
              ),
            ),
            createElement(
              "div",
              { className: "candidate-toolbar" },
              createElement("span", { className: "status-pill pill-open" }, candidate.statusLabel),
              createElement("span", { className: "neutral-tag" }, `跟进人：${candidate.assigneeLabel}`),
              createElement("span", { className: "surface-card-note" }, `上传人 ${candidate.uploaderLabel} · ${candidate.uploadedLabel}`),
              candidate.uploaderNote
                ? createElement("span", { className: "surface-card-note" }, `备注：${candidate.uploaderNote}`)
                : null,
            ),
          ),
          createElement(
            "div",
            { className: "candidate-action-grid" },
            createElement(Link, { href: candidate.href, className: "secondary-link-button" }, "简历详情"),
            candidate.interviewHref
              ? createElement(Link, { href: candidate.interviewHref, className: "secondary-link-button" }, "AI 面试")
              : createElement("span", { className: "secondary-link-button candidate-action-disabled" }, "待发起面试"),
            candidate.reportHref
              ? createElement(Link, { href: candidate.reportHref, className: "secondary-link-button" }, "面试报告")
              : createElement("span", { className: "secondary-link-button candidate-action-disabled" }, "暂无报告"),
            createElement(Link, { href: candidate.salaryHref, className: "secondary-link-button" }, "人资谈薪"),
            createElement(DeleteResumeButton, {
              resumeId: candidate.id,
              redirectTo: "/candidates",
              buttonLabel: "删除候选人",
              confirmMessage: "确认删除这位候选人吗？对应简历、题库和面试记录也会一起删除。",
              errorMessage: "删除候选人失败，请稍后重试",
            }),
          ),
        ),
      ),
    ),
  );
}
