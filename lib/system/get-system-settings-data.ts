import { parsePrismaPgConfig } from "../db/parse-prisma-pg-config";

type SettingsInput = {
  nodeEnv: string | undefined;
  nextAuthUrl: string | undefined;
  databaseUrl: string | undefined;
};

function getConnectionDetails(databaseUrl: string | undefined) {
  if (!databaseUrl) {
    return {
      schema: "public",
      hostLabel: "未配置",
      queryLabel: "未配置",
    };
  }

  const { connectionString, schema } = parsePrismaPgConfig(databaseUrl);
  const url = new URL(connectionString);
  const databaseName = url.pathname.replace(/^\//, "") || "未识别";
  const queryLabel = url.searchParams.toString() || "无";

  return {
    schema: schema ?? "public",
    hostLabel: `${url.host} / ${databaseName}`,
    queryLabel,
  };
}

export function buildSystemSettingsData(input: SettingsInput) {
  const nodeEnv = input.nodeEnv ?? "development";
  const connection = getConnectionDetails(input.databaseUrl);

  return {
    summary: [
      {
        label: "运行环境",
        value: nodeEnv,
        tone: "blue",
      },
      {
        label: "认证地址",
        value: input.nextAuthUrl ? "已配置" : "未配置",
        tone: input.nextAuthUrl ? "green" : "orange",
      },
      {
        label: "数据库连接",
        value: input.databaseUrl ? "已配置" : "未配置",
        tone: input.databaseUrl ? "green" : "orange",
      },
      {
        label: "当前 Schema",
        value: connection.schema,
        tone: "purple",
      },
    ],
    runtimeRows: [
      {
        label: "NEXTAUTH_URL",
        value: input.nextAuthUrl ?? "未配置",
      },
      {
        label: "数据库主机",
        value: connection.hostLabel,
      },
      {
        label: "连接参数",
        value: connection.queryLabel,
      },
      {
        label: "只读模式",
        value: "当前页面仅展示配置状态，不提供在线修改",
      },
    ],
    ruleRows: [
      {
        label: "角色体系",
        value: "管理员 / HR 经理 / 招聘专员 / 面试官",
      },
      {
        label: "待处理口径",
        value: "PENDING + SHORTLISTED + OFFER",
      },
      {
        label: "评价落库",
        value: "面试评价与谈薪评价统一写入 ResumeNote",
      },
      {
        label: "面试数据",
        value: "AI 面试记录写入 AiInterview，题目写入 InterviewQuestion",
      },
    ],
  };
}

export async function getSystemSettingsData() {
  return buildSystemSettingsData({
    nodeEnv: process.env.NODE_ENV,
    nextAuthUrl: process.env.NEXTAUTH_URL,
    databaseUrl: process.env.DATABASE_URL,
  });
}
