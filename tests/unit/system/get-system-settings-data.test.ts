import { describe, expect, it } from "vitest";
import { buildSystemSettingsData } from "../../../lib/system/get-system-settings-data";

describe("buildSystemSettingsData", () => {
  it("builds a readonly config view from env values and system rules", () => {
    const view = buildSystemSettingsData({
      nodeEnv: "production",
      nextAuthUrl: "https://jobs.example.com",
      databaseUrl: "postgresql://edy@localhost:5432/recruitment?sslmode=disable&schema=public",
    });

    expect(view.summary).toEqual([
      { label: "运行环境", value: "production", tone: "blue" },
      { label: "认证地址", value: "已配置", tone: "green" },
      { label: "数据库连接", value: "已配置", tone: "green" },
      { label: "当前 Schema", value: "public", tone: "purple" },
    ]);
    expect(view.runtimeRows).toEqual([
      { label: "NEXTAUTH_URL", value: "https://jobs.example.com" },
      { label: "数据库主机", value: "localhost:5432 / recruitment" },
      { label: "连接参数", value: "sslmode=disable" },
      { label: "只读模式", value: "当前页面仅展示配置状态，不提供在线修改" },
    ]);
    expect(view.ruleRows).toEqual([
      { label: "角色体系", value: "管理员 / HR 经理 / 招聘专员 / 面试官" },
      { label: "待处理口径", value: "PENDING + SHORTLISTED + OFFER" },
      { label: "评价落库", value: "面试评价与谈薪评价统一写入 ResumeNote" },
      { label: "面试数据", value: "AI 面试记录写入 AiInterview，题目写入 InterviewQuestion" },
    ]);
  });

  it("marks missing env values explicitly instead of throwing", () => {
    const view = buildSystemSettingsData({
      nodeEnv: undefined,
      nextAuthUrl: undefined,
      databaseUrl: undefined,
    });

    expect(view.summary[0]).toEqual({ label: "运行环境", value: "development", tone: "blue" });
    expect(view.summary[1]).toEqual({ label: "认证地址", value: "未配置", tone: "orange" });
    expect(view.summary[2]).toEqual({ label: "数据库连接", value: "未配置", tone: "orange" });
    expect(view.summary[3]).toEqual({ label: "当前 Schema", value: "public", tone: "purple" });
    expect(view.runtimeRows[0]).toEqual({ label: "NEXTAUTH_URL", value: "未配置" });
  });
});
