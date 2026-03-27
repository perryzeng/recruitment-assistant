import "dotenv/config";
import { hashSync } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { parsePrismaPgConfig } from "../lib/db/parse-prisma-pg-config";

const { connectionString, schema } = parsePrismaPgConfig(
  process.env.DATABASE_URL ?? "postgresql://edy@localhost:5432/recruitment",
);

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }, { schema }),
  log: ["warn", "error"],
});

async function main() {
  const passwordHash = hashSync("password123", 10);

  const department = await prisma.department.upsert({
    where: { name: "技术部" },
    create: { name: "技术部" },
    update: {},
  });

  const hrManager = await prisma.user.upsert({
    where: { email: "hr@example.com" },
    create: {
      name: "张晓明",
      email: "hr@example.com",
      passwordHash,
      role: "HR_MANAGER",
      status: "ACTIVE",
      departmentId: department.id,
    },
    update: {
      name: "张晓明",
      passwordHash,
      role: "HR_MANAGER",
      status: "ACTIVE",
      departmentId: department.id,
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { email: "recruiter@example.com" },
    create: {
      name: "李梅",
      email: "recruiter@example.com",
      passwordHash,
      role: "RECRUITER",
      status: "ACTIVE",
      departmentId: department.id,
    },
    update: {
      name: "李梅",
      passwordHash,
      role: "RECRUITER",
      status: "ACTIVE",
      departmentId: department.id,
    },
  });

  const interviewer = await prisma.user.upsert({
    where: { email: "interviewer@example.com" },
    create: {
      name: "张强",
      email: "interviewer@example.com",
      passwordHash,
      role: "INTERVIEWER",
      status: "ACTIVE",
      departmentId: department.id,
    },
    update: {
      name: "张强",
      passwordHash,
      role: "INTERVIEWER",
      status: "ACTIVE",
      departmentId: department.id,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    create: {
      name: "系统管理员",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE",
      lastLoginAt: new Date("2026-03-27T08:00:00.000Z"),
    },
    update: {
      name: "系统管理员",
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE",
      lastLoginAt: new Date("2026-03-27T08:00:00.000Z"),
    },
  });

  const adminAuditSeeds = [
    {
      targetUserId: admin.id,
      actorUserId: admin.id,
      action: "LOGIN" as const,
      detail: "admin@example.com 登录了系统管理后台。",
    },
    {
      targetUserId: admin.id,
      actorUserId: hrManager.id,
      action: "ROLE_CHANGED" as const,
      detail: "HR 管理员授予了系统管理后台访问权限。",
    },
  ];

  for (const auditSeed of adminAuditSeeds) {
    const existingAuditLog = await prisma.userAuditLog.findFirst({
      where: auditSeed,
    });

    if (!existingAuditLog) {
      await prisma.userAuditLog.create({
        data: auditSeed,
      });
    }
  }

  const job = await prisma.job.upsert({
    where: { id: "job_frontend_architect" },
    create: {
      id: "job_frontend_architect",
      title: "高级前端工程师",
      description: "负责核心业务前端架构设计、性能优化和团队协作规范建设。",
      requirements:
        "5年 React / TypeScript 经验，具备架构设计能力、性能优化经验和团队协作能力。",
      departmentId: department.id,
      createdById: hrManager.id,
      status: "OPEN",
    },
    update: {
      title: "高级前端工程师",
      description: "负责核心业务前端架构设计、性能优化和团队协作规范建设。",
      requirements:
        "5年 React / TypeScript 经验，具备架构设计能力、性能优化经验和团队协作能力。",
      departmentId: department.id,
      createdById: hrManager.id,
      status: "OPEN",
    },
  });

  const resume = await prisma.resume.upsert({
    where: { id: "resume_chen_zhiyuan" },
    create: {
      id: "resume_chen_zhiyuan",
      jobId: job.id,
      candidateName: "陈志远",
      filePath: "/tmp/recruitment-uploads/jobs/job_frontend_architect/resume_chen_zhiyuan.pdf",
      fileType: "PDF",
      extractedText:
        "5年 React 与 TypeScript 经验，主导百万用户产品前端架构设计，带过5人团队。",
      ocrProcessed: true,
      matchScore: 92,
      aiSummary:
        "候选人有扎实的 React 生态经验，主导过大型项目架构设计，具备团队管理能力。",
      aiPros: [
        "5年 React 深度经验，主导过百万用户产品",
        "熟悉性能优化，有 LCP/CLS 优化案例",
        "带过 5 人前端团队，有 Leader 经验",
      ],
      aiCons: [
        "简历未提及 Node.js 后端经验",
        "跳槽频率偏高，需了解离职原因",
      ],
      interviewQuestions: [],
      assignedToId: recruiter.id,
      interviewerId: interviewer.id,
      status: "INTERVIEW_1",
    },
    update: {
      jobId: job.id,
      candidateName: "陈志远",
      matchScore: 92,
      aiSummary:
        "候选人有扎实的 React 生态经验，主导过大型项目架构设计，具备团队管理能力。",
      aiPros: [
        "5年 React 深度经验，主导过百万用户产品",
        "熟悉性能优化，有 LCP/CLS 优化案例",
        "带过 5 人前端团队，有 Leader 经验",
      ],
      aiCons: [
        "简历未提及 Node.js 后端经验",
        "跳槽频率偏高，需了解离职原因",
      ],
      assignedToId: recruiter.id,
      interviewerId: interviewer.id,
      status: "INTERVIEW_1",
    },
  });

  await prisma.interviewQuestion.deleteMany({
    where: { resumeId: resume.id },
  });

  await prisma.interviewQuestion.createMany({
    data: [
      {
        resumeId: resume.id,
        jobId: job.id,
        question: "你主导过百万用户量级产品，具体遇到了哪些前端性能瓶颈，如何系统性优化的？",
        answer:
          "关注 LCP、FID、CLS 三项指标，通过代码分割、懒加载、CDN、缓存策略和虚拟列表等手段优化。",
        category: "TECHNICAL",
        isResumeRelated: true,
        relatedResumeExcerpt: "主导百万用户产品前端架构设计",
        sortOrder: 1,
      },
      {
        resumeId: resume.id,
        jobId: job.id,
        question: "你在简历中提到主导前端架构设计，具体是从哪些维度做架构决策的？",
        answer:
          "从可维护性、可扩展性、团队协作规范、构建效率和依赖管理等维度综合评估。",
        category: "TECHNICAL",
        isResumeRelated: true,
        relatedResumeExcerpt: "主导前端架构设计",
        sortOrder: 2,
      },
      {
        resumeId: resume.id,
        jobId: job.id,
        question: "React 18 中 Concurrent Mode 和 Suspense 的实际应用场景？",
        answer:
          "并发渲染允许中断低优先级任务，Suspense 配合 lazy/数据获取实现流式加载。",
        category: "TECHNICAL",
        isResumeRelated: false,
        sortOrder: 3,
      },
      {
        resumeId: resume.id,
        jobId: job.id,
        question: "你带过 5 人前端团队，在技术规范落地和 code review 方面是如何推进的？",
        answer:
          "通过 ESLint、Prettier、PR 模板、代码评审节奏和技术分享共同推进。",
        category: "MANAGEMENT",
        isResumeRelated: true,
        relatedResumeExcerpt: "带过5人团队",
        sortOrder: 4,
      },
    ],
  });

  await prisma.resumeNote.deleteMany({
    where: { resumeId: resume.id },
  });

  await prisma.resumeNote.createMany({
    data: [
      {
        resumeId: resume.id,
        authorId: recruiter.id,
        content: "候选人技术背景与岗位高度匹配，建议优先推进一面。",
        stage: "AI筛选",
      },
      {
        resumeId: resume.id,
        authorId: hrManager.id,
        content: "已安排面试官张强进行一面，候选人反馈积极。",
        stage: "一面安排",
      },
    ],
  });

  await prisma.aiInterview.upsert({
    where: { token: "interview_demo_token" },
    create: {
      resumeId: resume.id,
      token: "interview_demo_token",
      status: "COMPLETED",
      startedAt: new Date("2026-03-26T13:50:00.000Z"),
      completedAt: new Date("2026-03-26T14:32:00.000Z"),
      tabSwitchCount: 1,
      recommendation: "PROCEED",
      report: {
        overallScore: 82,
        recommendation: "PROCEED",
        dimensionScores: {
          technical: 88,
          communication: 72,
          learning: 80,
          teamwork: 75,
        },
        strengths: ["架构思路清晰", "性能优化经验扎实"],
        weaknesses: ["沟通稍显紧张"],
        anomalies: ["切屏 1 次（第3题期间）"],
      },
    },
    update: {
      status: "COMPLETED",
      completedAt: new Date("2026-03-26T14:32:00.000Z"),
      tabSwitchCount: 1,
      recommendation: "PROCEED",
      report: {
        overallScore: 82,
        recommendation: "PROCEED",
        dimensionScores: {
          technical: 88,
          communication: 72,
          learning: 80,
          teamwork: 75,
        },
        strengths: ["架构思路清晰", "性能优化经验扎实"],
        weaknesses: ["沟通稍显紧张"],
        anomalies: ["切屏 1 次（第3题期间）"],
      },
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
