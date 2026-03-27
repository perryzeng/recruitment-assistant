import { createElement } from "react";
import Link from "next/link";
import { db } from "../lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [jobCount, resumeCount, interviewCount, jobs] = await Promise.all([
    db.job.count(),
    db.resume.count(),
    db.aiInterview.count(),
    db.job.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        department: true,
        _count: {
          select: {
            resumes: true,
          },
        },
      },
    }),
  ]);

  return createElement(
    "main",
    { className: "auth-shell marketing-shell" },
    createElement(
      "section",
      { className: "auth-card marketing-card" },
      createElement("p", { className: "eyebrow" }, "招聘助手"),
      createElement("h1", null, "招聘业务 + 系统管理一体化后台"),
      createElement(
        "p",
        null,
        "一个入口覆盖招聘业务与系统管理：岗位发布、候选人推进、AI 面试协同，以及后台用户、角色权限、统计报表、系统配置都已纳入统一后台导航。",
      ),
      createElement(
        "div",
        { className: "landing-actions" },
        createElement(Link, { href: "/login" }, "进入登录"),
        createElement(Link, { href: "/dashboard" }, "进入后台"),
        createElement(Link, { href: "/system/users" }, "查看后台模块"),
      ),
      createElement(
        "section",
        { className: "landing-metrics" },
        ...[
          ["在招岗位", String(jobCount)],
          ["收到简历", String(resumeCount)],
          ["AI 面试", String(interviewCount)],
        ].map(([label, value]) =>
          createElement(
            "article",
            { key: label, className: "landing-metric-card" },
            createElement("strong", null, value),
            createElement("span", null, label),
          ),
        ),
      ),
      createElement(
        "section",
        { className: "landing-note-grid" },
        createElement(
          "article",
          { className: "landing-note-card" },
          createElement("h2", null, "默认账号"),
          createElement("p", null, "hr@example.com"),
          createElement("p", null, "password123"),
        ),
        createElement(
          "article",
          { className: "landing-note-card" },
          createElement("h2", null, "统一后台模块"),
          createElement("p", null, "招聘业务：业务概览、岗位管理、候选人管理、面试日程"),
          createElement("p", null, "系统管理：系统总览、后台用户、业务人员、角色权限、统计报表、系统配置"),
        ),
      ),
      createElement(
        "section",
        { className: "landing-jobs-section" },
        createElement(
          "div",
          { className: "landing-jobs-head" },
          createElement("h2", null, "最近岗位"),
          createElement(Link, { href: "/jobs", className: "secondary-link-button" }, "查看招聘业务"),
        ),
        createElement(
          "div",
          { className: "landing-jobs-shell" },
          jobs.length > 0
            ? createElement(
                "div",
                { className: "landing-job-stack" },
                ...jobs.map((job) =>
                  createElement(
                    "article",
                    { key: job.id, className: "job-prototype-card" },
                    createElement(
                      "div",
                      { className: "job-prototype-main" },
                      createElement(
                        "div",
                        { className: "job-prototype-head" },
                        createElement("h2", null, job.title),
                        createElement(
                          "span",
                          { className: "status-pill pill-open" },
                          job.status === "OPEN" ? "招募中" : job.status,
                        ),
                      ),
                      createElement("p", null, job.department.name),
                      createElement("p", null, job.description),
                    ),
                    createElement(
                      "div",
                      { className: "job-prototype-side" },
                      createElement(
                        "div",
                        { className: "job-prototype-metric" },
                        createElement("strong", null, job._count.resumes),
                        createElement("span", null, "份简历"),
                      ),
                      createElement(
                        Link,
                        { href: `/jobs/${job.id}`, className: "secondary-link-button" },
                        "查看详情",
                      ),
                    ),
                  ),
                ),
              )
            : createElement("div", { className: "landing-note-card" }, "当前还没有岗位数据。"),
        ),
      ),
    ),
  );
}
