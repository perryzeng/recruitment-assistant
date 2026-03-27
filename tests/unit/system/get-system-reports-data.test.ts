import { describe, expect, it } from "vitest";
import { buildSystemReportsData } from "../../../lib/system/get-system-reports-data";

describe("buildSystemReportsData", () => {
  it("builds report stats, distributions, and recent activity from query results", () => {
    const view = buildSystemReportsData({
      openJobCount: 3,
      resumeCount: 9,
      interviewCount: 4,
      userCount: 6,
      resumeStatusCounts: [
        { status: "PENDING", count: 2 },
        { status: "SHORTLISTED", count: 3 },
        { status: "INTERVIEW_1", count: 4 },
      ],
      jobStatusCounts: [
        { status: "OPEN", count: 3 },
        { status: "PAUSED", count: 1 },
      ],
      roleCounts: [
        { role: "ADMIN", count: 1 },
        { role: "HR_MANAGER", count: 2 },
        { role: "RECRUITER", count: 2 },
        { role: "INTERVIEWER", count: 1 },
      ],
      recentResumeDates: [
        new Date("2026-03-27T01:00:00.000Z"),
        new Date("2026-03-27T05:00:00.000Z"),
        new Date("2026-03-25T05:00:00.000Z"),
      ],
      recentInterviewDates: [
        new Date("2026-03-27T06:00:00.000Z"),
        new Date("2026-03-24T03:00:00.000Z"),
      ],
      now: new Date("2026-03-27T08:00:00.000Z"),
    });

    expect(view.stats).toEqual([
      { label: "在招岗位", value: "3", trend: "1 个岗位暂停或关闭", tone: "blue" },
      { label: "简历总数", value: "9", trend: "3 个状态分布已统计", tone: "green" },
      { label: "AI 面试总数", value: "4", trend: "近 7 天 2 场新增", tone: "orange" },
      { label: "后台用户总数", value: "6", trend: "4 类角色参与协作", tone: "purple" },
    ]);
    expect(view.resumeStatusRows).toEqual([
      { label: "待处理", value: "2" },
      { label: "已入围", value: "3" },
      { label: "一面中", value: "4" },
    ]);
    expect(view.jobStatusRows).toEqual([
      { label: "招募中", value: "3" },
      { label: "已暂停", value: "1" },
    ]);
    expect(view.roleRows).toEqual([
      { label: "管理员", value: "1" },
      { label: "HR 经理", value: "2" },
      { label: "招聘专员", value: "2" },
      { label: "面试官", value: "1" },
    ]);
    expect(view.recentActivityRows[0]).toEqual({
      dateLabel: "3/27",
      resumes: "2",
      interviews: "1",
    });
    expect(view.recentActivityRows).toHaveLength(7);
  });
});
