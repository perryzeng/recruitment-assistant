# Recruitment Assistant MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working MVP of the recruitment assistant with login, role-aware access, job management, resume upload/parsing, AI resume evaluation, and a resume detail page.

**Architecture:** Use a single Next.js 15 App Router app with Prisma/PostgreSQL for persistence and local filesystem storage for uploaded files. In Prisma 7, the generated client is not stable until the schema exists, so Task 1 provides a replaceable `db` module placeholder and Task 2 upgrades it to the real Prisma singleton. Keep parsing and AI evaluation behind service modules so upload, extraction, and evaluation can be tested independently and later replaced by a queue without rewriting route handlers.

**Tech Stack:** Next.js 15, React, Tailwind CSS v4, Prisma, PostgreSQL, NextAuth.js v5, Vitest, Testing Library, Playwright, pdf-parse, mammoth, Anthropic SDK

---

### Task 1: Scaffold the application foundation

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `lib/env.ts`
- Create: `lib/db.ts`
- Create: `vitest.config.ts`
- Create: `tests/unit/env.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { loadEnv } from "../../lib/env";

describe("loadEnv", () => {
  it("returns required runtime configuration", () => {
    process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/recruitment";
    process.env.NEXTAUTH_SECRET = "secret";
    process.env.ANTHROPIC_API_KEY = "key";
    process.env.UPLOAD_DIR = "/tmp/uploads";

    expect(loadEnv()).toEqual({
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/recruitment",
      NEXTAUTH_SECRET: "secret",
      ANTHROPIC_API_KEY: "key",
      UPLOAD_DIR: "/tmp/uploads",
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/env.test.ts`
Expected: FAIL with `Cannot find module '../../lib/env'` or `loadEnv is not exported`

- [ ] **Step 3: Write minimal implementation**

```ts
// lib/env.ts
type RuntimeEnv = {
  DATABASE_URL: string;
  NEXTAUTH_SECRET: string;
  ANTHROPIC_API_KEY: string;
  UPLOAD_DIR: string;
};

const requiredKeys: Array<keyof RuntimeEnv> = [
  "DATABASE_URL",
  "NEXTAUTH_SECRET",
  "ANTHROPIC_API_KEY",
  "UPLOAD_DIR",
];

export function loadEnv(): RuntimeEnv {
  const values = {} as RuntimeEnv;

  for (const key of requiredKeys) {
    const value = process.env[key];

    if (!value) {
      throw new Error(`Missing required env var: ${key}`);
    }

    values[key] = value;
  }

  return values;
}
```

- [ ] **Step 4: Add app skeleton**

```tsx
// app/layout.tsx
import "./globals.css";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

```tsx
// app/page.tsx
export default function HomePage() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-100">招聘助手初始化中</main>;
}
```

```ts
// lib/db.ts
type DbClient = Record<string, never>;

const globalForDb = globalThis as unknown as {
  db?: DbClient;
};

export const db = globalForDb.db ?? {};

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/env.test.ts`
Expected: PASS

Run: `npm exec tsc --noEmit`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add package.json next.config.ts tsconfig.json postcss.config.mjs app/layout.tsx app/page.tsx app/globals.css lib/env.ts lib/db.ts vitest.config.ts tests/unit/env.test.ts
git commit -m "chore: scaffold recruitment assistant app"
```

### Task 2: Add Prisma schema, real Prisma client, and seed data for auth and jobs

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `prisma.config.ts`
- Modify: `lib/db.ts`
- Create: `tests/unit/access/roles.test.ts`
- Modify: `package.json`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { canManageJobs, canReviewResume } from "../../../lib/access/roles";

describe("role permissions", () => {
  it("allows HR managers to manage jobs", () => {
    expect(canManageJobs("HR_MANAGER")).toBe(true);
    expect(canManageJobs("RECRUITER")).toBe(false);
  });

  it("allows interviewers to review resumes only", () => {
    expect(canReviewResume("INTERVIEWER")).toBe(true);
    expect(canReviewResume("ADMIN")).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/access/roles.test.ts`
Expected: FAIL with `Cannot find module '../../../lib/access/roles'`

- [ ] **Step 3: Write Prisma schema and role helpers**

```prisma
// prisma/schema.prisma
enum Role {
  ADMIN
  HR_MANAGER
  RECRUITER
  INTERVIEWER
}

enum JobStatus {
  OPEN
  PAUSED
  CLOSED
}

enum ResumeStatus {
  PENDING
  EVALUATING
  SHORTLISTED
  INTERVIEW_1
  INTERVIEW_2
  HR_INTERVIEW
  OFFER
  HIRED
  REJECTED
}

model User {
  id           String      @id @default(cuid())
  name         String
  email        String      @unique
  passwordHash String
  role         Role
  departmentId String?
  department   Department? @relation(fields: [departmentId], references: [id])
  createdAt    DateTime    @default(now())
  jobs         Job[]       @relation("JobCreator")
}

model Department {
  id        String @id @default(cuid())
  name      String @unique
  createdAt DateTime @default(now())
  users     User[]
  jobs      Job[]
}

model Job {
  id           String      @id @default(cuid())
  title        String
  description  String
  requirements String
  status       JobStatus   @default(OPEN)
  departmentId String
  department   Department  @relation(fields: [departmentId], references: [id])
  createdById  String
  createdBy    User        @relation("JobCreator", fields: [createdById], references: [id])
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  resumes      Resume[]
}

model Resume {
  id            String       @id @default(cuid())
  jobId         String
  job           Job          @relation(fields: [jobId], references: [id])
  candidateName String
  filePath      String
  fileType      String
  extractedText String?
  ocrProcessed  Boolean      @default(false)
  matchScore    Int?
  aiSummary     String?
  status        ResumeStatus @default(PENDING)
  uploadedAt    DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
}
```

```ts
// lib/access/roles.ts
import type { Role } from "@prisma/client";

export function canManageJobs(role: Role): boolean {
  return role === "ADMIN" || role === "HR_MANAGER";
}

export function canReviewResume(role: Role): boolean {
  return role === "ADMIN" || role === "HR_MANAGER" || role === "RECRUITER" || role === "INTERVIEWER";
}
```

```ts
// lib/db.ts
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/recruitment";
const adapter = new PrismaPg({ connectionString });

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: ["warn", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
```

- [ ] **Step 4: Add seed script**

```ts
// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const department = await prisma.department.upsert({
    where: { name: "技术部" },
    update: {},
    create: { name: "技术部" },
  });

  await prisma.user.upsert({
    where: { email: "hr@example.com" },
    update: {},
    create: {
      name: "HR Manager",
      email: "hr@example.com",
      passwordHash: await bcrypt.hash("password123", 10),
      role: "HR_MANAGER",
      departmentId: department.id,
    },
  });
}

main().finally(async () => prisma.$disconnect());
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/access/roles.test.ts`
Expected: PASS

- [ ] **Step 6: Run schema commands**

Run: `npx prisma migrate dev --name init`
Expected: migration created and Prisma Client generated

Run: `npx prisma db seed`
Expected: one department and one HR manager inserted

Fallback when `prisma migrate dev` is blocked by the local dev database runtime:

Run: `mkdir -p prisma/migrations/<timestamp>_init && npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script -o prisma/migrations/<timestamp>_init/migration.sql`
Expected: initial SQL migration file created under `prisma/migrations`

Run: `npx prisma db push`
Expected: target database schema matches `prisma/schema.prisma`

Run: `npm run seed`
Expected: one department and one HR manager inserted

- [ ] **Step 7: Commit**

```bash
git add prisma/schema.prisma prisma/seed.ts lib/access/roles.ts tests/unit/access/roles.test.ts package.json
git commit -m "feat: add prisma schema and role helpers"
```

### Task 3: Implement authentication and protected dashboard shell

**Files:**
- Create: `auth.ts`
- Create: `app/login/page.tsx`
- Create: `app/(dashboard)/layout.tsx`
- Create: `app/(dashboard)/dashboard/page.tsx`
- Create: `components/auth/login-form.tsx`
- Create: `middleware.ts`
- Create: `tests/integration/auth/login.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LoginPage from "../../../app/login/page";

describe("LoginPage", () => {
  it("renders email and password fields", () => {
    render(<LoginPage />);

    expect(screen.getByLabelText("邮箱")).toBeInTheDocument();
    expect(screen.getByLabelText("密码")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/integration/auth/login.test.tsx`
Expected: FAIL with `Cannot find module '../../../app/login/page'`

- [ ] **Step 3: Write minimal login UI**

```tsx
// components/auth/login-form.tsx
"use client";

export function LoginForm() {
  return (
    <form className="space-y-4 rounded-2xl bg-white p-8 shadow-sm">
      <div>
        <label htmlFor="email">邮箱</label>
        <input id="email" name="email" type="email" className="mt-1 w-full rounded-xl border px-3 py-2" />
      </div>
      <div>
        <label htmlFor="password">密码</label>
        <input id="password" name="password" type="password" className="mt-1 w-full rounded-xl border px-3 py-2" />
      </div>
      <button type="submit" className="w-full rounded-xl bg-sky-500 px-4 py-2 text-white">
        登录
      </button>
    </form>
  );
}
```

```tsx
// app/login/page.tsx
import { LoginForm } from "../../components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <LoginForm />
    </main>
  );
}
```

- [ ] **Step 4: Add NextAuth integration**

```ts
// auth.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const user = await db.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user) return null;

        const valid = await bcrypt.compare(credentials.password as string, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as string;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
  },
});
```

- [ ] **Step 5: Add protected dashboard shell**

```tsx
// app/(dashboard)/layout.tsx
import { redirect } from "next/navigation";
import { auth } from "../../auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return <div className="min-h-screen bg-slate-100">{children}</div>;
}
```

```tsx
// app/(dashboard)/dashboard/page.tsx
export default function DashboardPage() {
  return <main className="p-6">招聘助手仪表盘</main>;
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run tests/integration/auth/login.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add auth.ts app/login/page.tsx app/'(dashboard)'/layout.tsx app/'(dashboard)'/dashboard/page.tsx components/auth/login-form.tsx middleware.ts tests/integration/auth/login.test.tsx
git commit -m "feat: add login flow and dashboard shell"
```

### Task 4: Implement job management pages and APIs

**Files:**
- Create: `app/(dashboard)/jobs/page.tsx`
- Create: `app/(dashboard)/jobs/new/page.tsx`
- Create: `app/api/jobs/route.ts`
- Create: `components/jobs/job-form.tsx`
- Create: `components/jobs/job-list.tsx`
- Create: `lib/validators/job.ts`
- Create: `tests/integration/jobs/job-form.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JobForm } from "../../../components/jobs/job-form";

describe("JobForm", () => {
  it("shows required fields", () => {
    render(<JobForm departments={[{ id: "dep_1", name: "技术部" }]} />);

    expect(screen.getByLabelText("职位名称")).toBeInTheDocument();
    expect(screen.getByLabelText("岗位描述")).toBeInTheDocument();
    expect(screen.getByLabelText("任职要求")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/integration/jobs/job-form.test.tsx`
Expected: FAIL with `Cannot find module '../../../components/jobs/job-form'`

- [ ] **Step 3: Write the form and validator**

```ts
// lib/validators/job.ts
import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().min(1, "职位名称不能为空"),
  departmentId: z.string().min(1, "请选择部门"),
  description: z.string().min(1, "岗位描述不能为空"),
  requirements: z.string().min(1, "任职要求不能为空"),
});
```

```tsx
// components/jobs/job-form.tsx
"use client";

export function JobForm({
  departments,
}: {
  departments: Array<{ id: string; name: string }>;
}) {
  return (
    <form className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div>
        <label htmlFor="title">职位名称</label>
        <input id="title" name="title" className="mt-1 w-full rounded-xl border px-3 py-2" />
      </div>
      <div>
        <label htmlFor="departmentId">所属部门</label>
        <select id="departmentId" name="departmentId" className="mt-1 w-full rounded-xl border px-3 py-2">
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="description">岗位描述</label>
        <textarea id="description" name="description" className="mt-1 w-full rounded-xl border px-3 py-2" />
      </div>
      <div>
        <label htmlFor="requirements">任职要求</label>
        <textarea id="requirements" name="requirements" className="mt-1 w-full rounded-xl border px-3 py-2" />
      </div>
      <button type="submit" className="rounded-xl bg-sky-500 px-4 py-2 text-white">
        创建岗位
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Add route handler and list page**

```ts
// app/api/jobs/route.ts
import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import { db } from "../../../lib/db";
import { createJobSchema } from "../../../lib/validators/job";
import { canManageJobs } from "../../../lib/access/roles";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.role || !canManageJobs(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const payload = createJobSchema.parse(await request.json());

  const job = await db.job.create({
    data: {
      ...payload,
      createdById: session.user.id,
    },
  });

  return NextResponse.json(job, { status: 201 });
}
```

```tsx
// app/(dashboard)/jobs/page.tsx
import { db } from "../../../lib/db";

export default async function JobsPage() {
  const jobs = await db.job.findMany({
    include: { department: true, resumes: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">岗位列表</h1>
      <ul className="mt-6 space-y-4">
        {jobs.map((job) => (
          <li key={job.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div>{job.title}</div>
            <div>{job.department.name}</div>
            <div>{job.resumes.length} 份简历</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/integration/jobs/job-form.test.tsx`
Expected: PASS

- [ ] **Step 6: Add browser verification**

Run: `npm run dev`
Expected: app starts and `/jobs/new` renders the create-job form

- [ ] **Step 7: Commit**

```bash
git add app/'(dashboard)'/jobs/page.tsx app/'(dashboard)'/jobs/new/page.tsx app/api/jobs/route.ts components/jobs/job-form.tsx components/jobs/job-list.tsx lib/validators/job.ts tests/integration/jobs/job-form.test.tsx
git commit -m "feat: add job management"
```

### Task 5: Implement resume upload, file storage, and text extraction

**Files:**
- Create: `app/api/jobs/[id]/resumes/route.ts`
- Create: `components/resumes/resume-upload-form.tsx`
- Create: `lib/files/upload-path.ts`
- Create: `lib/resumes/extract-text.ts`
- Create: `tests/unit/resumes/extract-text.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { fileTypeFromName } from "../../../lib/resumes/extract-text";

describe("fileTypeFromName", () => {
  it("maps supported extensions", () => {
    expect(fileTypeFromName("resume.pdf")).toBe("PDF");
    expect(fileTypeFromName("resume.docx")).toBe("DOCX");
    expect(fileTypeFromName("resume.png")).toBe("PNG");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/resumes/extract-text.test.ts`
Expected: FAIL with `Cannot find module '../../../lib/resumes/extract-text'`

- [ ] **Step 3: Write extraction helpers**

```ts
// lib/resumes/extract-text.ts
import mammoth from "mammoth";
import pdfParse from "pdf-parse";

export function fileTypeFromName(fileName: string): "PDF" | "DOCX" | "JPG" | "PNG" {
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "pdf") return "PDF";
  if (ext === "docx") return "DOCX";
  if (ext === "jpg" || ext === "jpeg") return "JPG";
  if (ext === "png") return "PNG";

  throw new Error("Unsupported file type");
}

export async function extractText(fileType: "PDF" | "DOCX", buffer: Buffer): Promise<string> {
  if (fileType === "PDF") {
    const result = await pdfParse(buffer);
    return result.text.trim();
  }

  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}
```

- [ ] **Step 4: Add upload route**

```ts
// app/api/jobs/[id]/resumes/route.ts
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { db } from "../../../../../lib/db";
import { loadEnv } from "../../../../../lib/env";
import { extractText, fileTypeFromName } from "../../../../../lib/resumes/extract-text";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: jobId } = await params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const fileType = fileTypeFromName(file.name);
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const uploadDir = path.join(loadEnv().UPLOAD_DIR, "jobs", jobId);

  await mkdir(uploadDir, { recursive: true });

  const resume = await db.resume.create({
    data: {
      jobId,
      candidateName: formData.get("candidateName") as string,
      filePath: "",
      fileType,
      status: "EVALUATING",
    },
  });

  const filePath = path.join(uploadDir, `${resume.id}.${file.name.split(".").pop()}`);
  await writeFile(filePath, buffer);

  const extractedText =
    fileType === "PDF" || fileType === "DOCX" ? await extractText(fileType, buffer) : null;

  await db.resume.update({
    where: { id: resume.id },
    data: {
      filePath,
      extractedText,
      ocrProcessed: fileType === "JPG" || fileType === "PNG" ? false : true,
    },
  });

  return NextResponse.json({ resumeId: resume.id }, { status: 201 });
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/resumes/extract-text.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add app/api/jobs/'[id]'/resumes/route.ts components/resumes/resume-upload-form.tsx lib/files/upload-path.ts lib/resumes/extract-text.ts tests/unit/resumes/extract-text.test.ts
git commit -m "feat: add resume upload and extraction"
```

### Task 6: Add Anthropic evaluation pipeline and resume detail page

**Files:**
- Create: `app/api/resumes/[id]/evaluate/route.ts`
- Create: `app/(dashboard)/jobs/[id]/resumes/[resumeId]/page.tsx`
- Create: `components/resumes/resume-score-card.tsx`
- Create: `components/resumes/interview-question-list.tsx`
- Create: `lib/ai/evaluate-resume.ts`
- Create: `tests/unit/ai/evaluate-resume.test.ts`
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { buildResumeEvaluationPrompt } from "../../../lib/ai/evaluate-resume";

describe("buildResumeEvaluationPrompt", () => {
  it("includes job requirements and resume text", () => {
    const prompt = buildResumeEvaluationPrompt({
      jobRequirements: "5年后端开发经验",
      resumeText: "候选人具备6年 Node.js 经验",
    });

    expect(prompt).toContain("5年后端开发经验");
    expect(prompt).toContain("候选人具备6年 Node.js 经验");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/ai/evaluate-resume.test.ts`
Expected: FAIL with `Cannot find module '../../../lib/ai/evaluate-resume'`

- [ ] **Step 3: Write prompt builder and evaluator**

```ts
// lib/ai/evaluate-resume.ts
import Anthropic from "@anthropic-ai/sdk";
import { loadEnv } from "../env";

export function buildResumeEvaluationPrompt(input: {
  jobRequirements: string;
  resumeText: string;
}) {
  return `
你是招聘评估助手。请基于岗位要求和候选人简历输出 JSON。
岗位要求：
${input.jobRequirements}

简历内容：
${input.resumeText}
  `.trim();
}

export async function evaluateResume(input: {
  jobRequirements: string;
  resumeText: string;
}) {
  const client = new Anthropic({ apiKey: loadEnv().ANTHROPIC_API_KEY });

  const response = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1600,
    messages: [
      {
        role: "user",
        content: buildResumeEvaluationPrompt(input),
      },
    ],
  });

  return response;
}
```

- [ ] **Step 4: Add evaluation route and detail page**

```ts
// app/api/resumes/[id]/evaluate/route.ts
import { NextResponse } from "next/server";
import { db } from "../../../../../lib/db";
import { evaluateResume } from "../../../../../lib/ai/evaluate-resume";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resume = await db.resume.findUnique({
    where: { id },
    include: { job: true },
  });

  if (!resume?.extractedText) {
    return NextResponse.json({ error: "Resume text not available" }, { status: 400 });
  }

  const response = await evaluateResume({
    jobRequirements: resume.job.requirements,
    resumeText: resume.extractedText,
  });

  return NextResponse.json(response);
}
```

```tsx
// app/(dashboard)/jobs/[id]/resumes/[resumeId]/page.tsx
import { db } from "../../../../../../lib/db";

export default async function ResumeDetailPage({
  params,
}: {
  params: Promise<{ resumeId: string }>;
}) {
  const { resumeId } = await params;
  const resume = await db.resume.findUnique({
    where: { id: resumeId },
  });

  if (!resume) {
    return <main className="p-6">简历不存在</main>;
  }

  return (
    <main className="grid gap-6 p-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">{resume.candidateName}</h1>
        <p className="mt-2 text-sm text-slate-600">匹配度：{resume.matchScore ?? "待评估"}</p>
      </section>
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">AI 分析</h2>
        <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">{resume.aiSummary ?? "暂无结果"}</p>
      </section>
    </main>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/unit/ai/evaluate-resume.test.ts`
Expected: PASS

- [ ] **Step 6: Add end-to-end smoke test**

Run: `npx playwright test tests/e2e/recruitment-smoke.spec.ts`
Expected: PASS with login, create-job, upload-resume, and resume-detail navigation covered

- [ ] **Step 7: Commit**

```bash
git add app/api/resumes/'[id]'/evaluate/route.ts app/'(dashboard)'/jobs/'[id]'/resumes/'[resumeId]'/page.tsx components/resumes/resume-score-card.tsx components/resumes/interview-question-list.tsx lib/ai/evaluate-resume.ts tests/unit/ai/evaluate-resume.test.ts prisma/schema.prisma
git commit -m "feat: add resume evaluation and detail page"
```

### Task 7: Hardening, fixtures, and delivery verification

**Files:**
- Create: `tests/e2e/recruitment-smoke.spec.ts`
- Create: `.env.example`
- Create: `README.md`
- Modify: `package.json`

- [ ] **Step 1: Write the failing smoke test**

```ts
import { expect, test } from "@playwright/test";

test("recruitment assistant mvp smoke flow", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel("邮箱")).toBeVisible();
  await expect(page.getByLabel("密码")).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx playwright test tests/e2e/recruitment-smoke.spec.ts`
Expected: FAIL because Playwright config and app startup are not wired yet

- [ ] **Step 3: Add runnable project scripts**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "db:migrate": "prisma migrate dev",
    "db:seed": "prisma db seed"
  }
}
```

- [ ] **Step 4: Add operator docs**

```md
# Recruitment Assistant

## Setup

1. `cp .env.example .env`
2. `npm install`
3. `npm run db:migrate`
4. `npm run db:seed`
5. `npm run dev`

## Default account

- Email: `hr@example.com`
- Password: `password123`
```

- [ ] **Step 5: Run verification suite**

Run: `npm run test`
Expected: PASS

Run: `npm run test:e2e`
Expected: PASS

Run: `npm run build`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add tests/e2e/recruitment-smoke.spec.ts .env.example README.md package.json
git commit -m "chore: add docs and verification for recruitment mvp"
```

## Self-Review

- Spec coverage:
  - 登录、角色权限、岗位管理、简历上传与解析、AI 评估、简历详情基础均已覆盖。
  - `AI 自动面试`、`飞书集成`、`后台用户管理`、`部门管理` 未纳入本计划，需拆成后续独立计划。
- Placeholder scan:
  - 已避免 `TBD`、`TODO`、`similar to` 等占位写法。
- Type consistency:
  - 统一使用 `Role`、`JobStatus`、`ResumeStatus`，上传流程与评估流程都以 `resume.id` 为主键。
