# Recruitment Assistant Prototype Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the current MVP into a functionality-complete prototype-aligned recruitment assistant that matches the approved brainstorm flows across dashboard, job detail, resume handling, AI interview, interviewer review, and HR salary review.

**Architecture:** Keep the existing Next.js 15 + Prisma + NextAuth stack, but replace the thin MVP pages with a shared dashboard application shell and route set that mirrors the brainstorm prototype. Move interview questions out of JSON into first-class relational records, add interview/report/note entities, and create page-specific data loaders so the UI can render real workflow data instead of ad hoc placeholders.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS v4 + custom CSS, Prisma 7, PostgreSQL, NextAuth Credentials, Vitest, Playwright, Anthropic SDK

---

### Task 1: Expand the data model to support prototype-complete workflows

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20260327140000_prototype_alignment/migration.sql`
- Modify: `prisma/seed.ts`
- Create: `tests/unit/data/prototype-schema-shape.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("prototype schema shape", () => {
  it("defines interview, note, and structured question models", () => {
    const schema = readFileSync(
      new URL("../../../prisma/schema.prisma", import.meta.url),
      "utf8",
    );

    expect(schema).toContain("model InterviewQuestion");
    expect(schema).toContain("model ResumeNote");
    expect(schema).toContain("model AiInterview");
    expect(schema).toContain("aiPros");
    expect(schema).toContain("aiCons");
    expect(schema).toContain("assignedToId");
    expect(schema).toContain("interviewerId");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/data/prototype-schema-shape.test.ts`
Expected: FAIL because the new models/fields are missing

- [ ] **Step 3: Update Prisma schema**

```prisma
enum InterviewQuestionCategory {
  TECHNICAL
  MANAGEMENT
  BEHAVIORAL
  HR
}

enum AiInterviewStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  TERMINATED
}

enum InterviewRecommendation {
  PROCEED
  HOLD
  REJECT
}

model Resume {
  id                 String              @id @default(cuid())
  jobId              String
  job                Job                 @relation(fields: [jobId], references: [id])
  candidateName      String
  filePath           String
  fileType           String
  extractedText      String?
  ocrProcessed       Boolean             @default(false)
  matchScore         Int?
  aiSummary          String?
  aiPros             Json?
  aiCons             Json?
  interviewQuestions Json?
  assignedToId       String?
  assignedTo         User?               @relation("ResumeAssignee", fields: [assignedToId], references: [id])
  interviewerId      String?
  interviewer        User?               @relation("ResumeInterviewer", fields: [interviewerId], references: [id])
  status             ResumeStatus        @default(PENDING)
  uploadedAt         DateTime            @default(now())
  updatedAt          DateTime            @updatedAt
  questions          InterviewQuestion[]
  notes              ResumeNote[]
  interviews         AiInterview[]
}

model InterviewQuestion {
  id                   String                    @id @default(cuid())
  resumeId             String
  resume               Resume                    @relation(fields: [resumeId], references: [id])
  jobId                String
  job                  Job                       @relation(fields: [jobId], references: [id])
  question             String
  answer               String?
  category             InterviewQuestionCategory
  isResumeRelated      Boolean                   @default(false)
  relatedResumeExcerpt String?
  sortOrder            Int                       @default(0)
  createdAt            DateTime                  @default(now())
}

model ResumeNote {
  id        String   @id @default(cuid())
  resumeId  String
  resume    Resume   @relation(fields: [resumeId], references: [id])
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  content   String
  stage     String
  createdAt DateTime @default(now())
}

model AiInterview {
  id                 String                  @id @default(cuid())
  resumeId           String
  resume             Resume                  @relation(fields: [resumeId], references: [id])
  token              String                  @unique
  status             AiInterviewStatus       @default(PENDING)
  startedAt          DateTime?
  completedAt        DateTime?
  tabSwitchCount     Int                     @default(0)
  report             Json?
  recommendation     InterviewRecommendation?
  createdAt          DateTime                @default(now())
}
```

- [ ] **Step 4: Add migration SQL**

```sql
ALTER TABLE "Resume"
ADD COLUMN "aiPros" JSONB,
ADD COLUMN "aiCons" JSONB,
ADD COLUMN "assignedToId" TEXT,
ADD COLUMN "interviewerId" TEXT;

CREATE TYPE "InterviewQuestionCategory" AS ENUM ('TECHNICAL', 'MANAGEMENT', 'BEHAVIORAL', 'HR');
CREATE TYPE "AiInterviewStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'TERMINATED');
CREATE TYPE "InterviewRecommendation" AS ENUM ('PROCEED', 'HOLD', 'REJECT');

CREATE TABLE "InterviewQuestion" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "jobId" TEXT NOT NULL,
  "question" TEXT NOT NULL,
  "answer" TEXT,
  "category" "InterviewQuestionCategory" NOT NULL,
  "isResumeRelated" BOOLEAN NOT NULL DEFAULT false,
  "relatedResumeExcerpt" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InterviewQuestion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResumeNote" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "authorId" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "stage" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResumeNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AiInterview" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "status" "AiInterviewStatus" NOT NULL DEFAULT 'PENDING',
  "startedAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "tabSwitchCount" INTEGER NOT NULL DEFAULT 0,
  "report" JSONB,
  "recommendation" "InterviewRecommendation",
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AiInterview_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AiInterview_token_key" ON "AiInterview"("token");

ALTER TABLE "Resume"
ADD CONSTRAINT "Resume_assignedToId_fkey"
FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Resume"
ADD CONSTRAINT "Resume_interviewerId_fkey"
FOREIGN KEY ("interviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "InterviewQuestion"
ADD CONSTRAINT "InterviewQuestion_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InterviewQuestion"
ADD CONSTRAINT "InterviewQuestion_jobId_fkey"
FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResumeNote"
ADD CONSTRAINT "ResumeNote_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResumeNote"
ADD CONSTRAINT "ResumeNote_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AiInterview"
ADD CONSTRAINT "AiInterview_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

- [ ] **Step 5: Seed prototype-supporting demo data**

```ts
await prisma.job.upsert({
  where: { id: "job_frontend_architect" },
  update: {},
  create: {
    id: "job_frontend_architect",
    title: "高级前端工程师",
    description: "负责核心业务前端架构与性能优化",
    requirements: "5年 React / TypeScript 经验，具备架构设计和团队协作能力",
    departmentId: department.id,
    createdById: hrUser.id,
    status: "OPEN",
  },
});
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run tests/unit/data/prototype-schema-shape.test.ts`
Expected: PASS

Run: `npm run prisma:generate`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add prisma/schema.prisma prisma/migrations/20260327140000_prototype_alignment/migration.sql prisma/seed.ts tests/unit/data/prototype-schema-shape.test.ts
git commit -m "feat: expand data model for prototype workflows"
```

### Task 2: Build a shared prototype-aligned application shell

**Files:**
- Create: `components/app/sidebar.tsx`
- Create: `components/app/topbar.tsx`
- Create: `components/app/app-shell.tsx`
- Modify: `app/(dashboard)/layout.tsx`
- Modify: `app/globals.css`
- Create: `tests/integration/app-shell.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppShell } from "../../components/app/app-shell";

describe("AppShell", () => {
  it("renders prototype navigation sections", () => {
    const html = renderToStaticMarkup(
      createElement(AppShell, {
        title: "概览",
        children: createElement("div", null, "content"),
      }),
    );

    expect(html).toContain("招聘助手");
    expect(html).toContain("概览");
    expect(html).toContain("岗位管理");
    expect(html).toContain("候选人");
    expect(html).toContain("面试日程");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/integration/app-shell.test.tsx`
Expected: FAIL because `AppShell` does not exist

- [ ] **Step 3: Implement shell components**

```tsx
export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-shell-main">
        <Topbar title={title} />
        <div className="app-shell-content">{children}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Add shared shell CSS**

```css
.app-shell { display: flex; min-height: 100vh; background: #f2f2f7; }
.sidebar { width: 220px; background: #fff; border-right: 1px solid #e5e5ea; }
.topbar { background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); }
```

- [ ] **Step 5: Wire dashboard layout through the shell**

```tsx
return <AppShell title="概览">{children}</AppShell>;
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run tests/integration/app-shell.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add components/app/sidebar.tsx components/app/topbar.tsx components/app/app-shell.tsx app/(dashboard)/layout.tsx app/globals.css tests/integration/app-shell.test.tsx
git commit -m "feat: add prototype application shell"
```

### Task 3: Rebuild the dashboard overview to match the prototype workbench

**Files:**
- Modify: `app/(dashboard)/dashboard/page.tsx`
- Create: `lib/dashboard/get-dashboard-data.ts`
- Create: `tests/integration/dashboard-overview.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import DashboardPage from "../../app/(dashboard)/dashboard/page";

describe("DashboardPage", () => {
  it("renders statistics, pending items, and shortcuts", () => {
    const html = renderToStaticMarkup(createElement(DashboardPage));

    expect(html).toContain("在招岗位");
    expect(html).toContain("收到简历");
    expect(html).toContain("待处理");
    expect(html).toContain("上传简历");
    expect(html).toContain("AI 面试报告");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/integration/dashboard-overview.test.tsx`
Expected: FAIL because the page is still minimal

- [ ] **Step 3: Add dashboard data loader**

```ts
export async function getDashboardData() {
  return {
    stats: [
      { label: "在招岗位", value: 12, tone: "blue" },
      { label: "收到简历", value: 86, tone: "green" },
      { label: "面试中", value: 23, tone: "orange" },
      { label: "待处理", value: 5, tone: "purple" },
    ],
  };
}
```

- [ ] **Step 4: Rebuild the page structure**

```tsx
<section className="stats-grid">...</section>
<section className="content-grid">...</section>
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/integration/dashboard-overview.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add app/(dashboard)/dashboard/page.tsx lib/dashboard/get-dashboard-data.ts tests/integration/dashboard-overview.test.tsx
git commit -m "feat: rebuild dashboard overview"
```

### Task 4: Add prototype-complete job detail and resume upload pages

**Files:**
- Create: `app/(dashboard)/jobs/[id]/page.tsx`
- Create: `app/(dashboard)/jobs/[id]/resumes/upload/page.tsx`
- Create: `lib/jobs/get-job-detail.ts`
- Modify: `components/resumes/resume-upload-form.tsx`
- Create: `tests/integration/job-detail-page.test.tsx`
- Create: `tests/integration/resume-upload-page.test.tsx`

- [ ] **Step 1: Write the failing job detail test**

```tsx
expect(html).toContain("筛选：");
expect(html).toContain("按匹配度排序");
expect(html).toContain("上传简历");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/integration/job-detail-page.test.tsx`
Expected: FAIL because the route does not exist

- [ ] **Step 3: Implement job detail data loader**

```ts
export async function getJobDetail(jobId: string) {
  const job = await db.job.findUnique({
    where: { id: jobId },
    include: {
      resumes: {
        include: { assignedTo: true, interviewer: true, questions: true },
        orderBy: { matchScore: "desc" },
      },
      department: true,
    },
  });

  return job;
}
```

- [ ] **Step 4: Build the job detail page**

```tsx
<main className="job-detail-page">
  <section className="job-detail-header">...</section>
  <section className="job-filter-bar">...</section>
  <section className="resume-card-list">...</section>
</main>
```

- [ ] **Step 5: Rebuild upload page to match prototype**

```tsx
<main className="upload-page">
  <div className="upload-dropzone">...</div>
  <ResumeUploadForm jobId={job.id} />
</main>
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run tests/integration/job-detail-page.test.tsx tests/integration/resume-upload-page.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add app/(dashboard)/jobs/[id]/page.tsx app/(dashboard)/jobs/[id]/resumes/upload/page.tsx lib/jobs/get-job-detail.ts components/resumes/resume-upload-form.tsx tests/integration/job-detail-page.test.tsx tests/integration/resume-upload-page.test.tsx
git commit -m "feat: add job detail and upload pages"
```

### Task 5: Rebuild resume detail with strengths, concerns, grouped questions, and notes

**Files:**
- Modify: `app/(dashboard)/jobs/[id]/resumes/[resumeId]/page.tsx`
- Create: `components/resumes/resume-pros-cons.tsx`
- Create: `components/resumes/resume-notes.tsx`
- Create: `lib/resumes/get-resume-detail.ts`
- Create: `tests/integration/resume-detail-page.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
expect(html).toContain("AI 综合评估");
expect(html).toContain("优势");
expect(html).toContain("待确认");
expect(html).toContain("面试题库");
expect(html).toContain("跟进备注");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/integration/resume-detail-page.test.tsx`
Expected: FAIL because the current page is too minimal

- [ ] **Step 3: Add a detail loader that hydrates related records**

```ts
include: {
  assignedTo: true,
  interviewer: true,
  notes: { include: { author: true }, orderBy: { createdAt: "desc" } },
  questions: { orderBy: { sortOrder: "asc" } },
  interviews: { orderBy: { createdAt: "desc" } },
}
```

- [ ] **Step 4: Render prototype-aligned sections**

```tsx
<ResumeScoreCard ... />
<ResumeProsCons pros={pros} cons={cons} />
<InterviewQuestionList groupedQuestions={groupedQuestions} />
<ResumeNotes notes={resume.notes} />
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/integration/resume-detail-page.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add app/(dashboard)/jobs/[id]/resumes/[resumeId]/page.tsx components/resumes/resume-pros-cons.tsx components/resumes/resume-notes.tsx lib/resumes/get-resume-detail.ts tests/integration/resume-detail-page.test.tsx
git commit -m "feat: rebuild resume detail page"
```

### Task 6: Add AI interview launch, candidate session, and report flows

**Files:**
- Create: `app/interview/[token]/page.tsx`
- Create: `app/(dashboard)/interviews/[id]/report/page.tsx`
- Create: `app/api/resumes/[id]/interviews/route.ts`
- Create: `app/api/interviews/[token]/route.ts`
- Create: `app/api/interviews/[token]/submit/route.ts`
- Create: `lib/interviews/create-interview.ts`
- Create: `lib/interviews/get-interview-session.ts`
- Create: `lib/interviews/build-report.ts`
- Create: `tests/unit/interviews/interview-flow.test.ts`
- Create: `tests/integration/interview-report-page.test.tsx`

- [ ] **Step 1: Write the failing unit test**

```ts
expect(result.token).toMatch(/^interview_/);
expect(result.status).toBe("PENDING");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/interviews/interview-flow.test.ts`
Expected: FAIL because interview services do not exist

- [ ] **Step 3: Implement interview creation**

```ts
export async function createInterview(resumeId: string) {
  return db.aiInterview.create({
    data: {
      resumeId,
      token: `interview_${crypto.randomUUID()}`,
      status: "PENDING",
    },
  });
}
```

- [ ] **Step 4: Build candidate-facing interview page**

```tsx
<main className="candidate-interview-shell">
  <section className="candidate-interview-welcome">...</section>
  <section className="candidate-question-card">...</section>
</main>
```

- [ ] **Step 5: Add submission API and report page**

```ts
await db.aiInterview.update({
  where: { token },
  data: {
    status: "COMPLETED",
    completedAt: new Date(),
    report,
  },
});
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run tests/unit/interviews/interview-flow.test.ts tests/integration/interview-report-page.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add app/interview/[token]/page.tsx app/(dashboard)/interviews/[id]/report/page.tsx app/api/resumes/[id]/interviews/route.ts app/api/interviews/[token]/route.ts app/api/interviews/[token]/submit/route.ts lib/interviews/create-interview.ts lib/interviews/get-interview-session.ts lib/interviews/build-report.ts tests/unit/interviews/interview-flow.test.ts tests/integration/interview-report-page.test.tsx
git commit -m "feat: add ai interview flow"
```

### Task 7: Add interviewer and HR salary review views

**Files:**
- Create: `app/(dashboard)/interviewer/resumes/[resumeId]/page.tsx`
- Create: `app/(dashboard)/hr/resumes/[resumeId]/salary/page.tsx`
- Create: `components/interviews/interviewer-review-form.tsx`
- Create: `components/hr/salary-offer-form.tsx`
- Create: `tests/integration/interviewer-view.test.tsx`
- Create: `tests/integration/hr-salary-view.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
expect(html).toContain("面试官视角");
expect(html).toContain("面试评价");
expect(html).toContain("AI 薪资建议");
expect(html).toContain("谈薪话术参考");
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/integration/interviewer-view.test.tsx tests/integration/hr-salary-view.test.tsx`
Expected: FAIL because the routes do not exist

- [ ] **Step 3: Build interviewer review page**

```tsx
<main className="split-review-page">
  <section className="review-left">...</section>
  <section className="review-right"><InterviewerReviewForm /></section>
</main>
```

- [ ] **Step 4: Build HR salary page**

```tsx
<main className="split-review-page">
  <section className="review-left">...</section>
  <section className="review-right"><SalaryOfferForm /></section>
</main>
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run tests/integration/interviewer-view.test.tsx tests/integration/hr-salary-view.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add app/(dashboard)/interviewer/resumes/[resumeId]/page.tsx app/(dashboard)/hr/resumes/[resumeId]/salary/page.tsx components/interviews/interviewer-review-form.tsx components/hr/salary-offer-form.tsx tests/integration/interviewer-view.test.tsx tests/integration/hr-salary-view.test.tsx
git commit -m "feat: add interviewer and hr review views"
```

### Task 8: Add end-to-end verification for the prototype-aligned flow

**Files:**
- Modify: `tests/e2e/recruitment-smoke.spec.ts`
- Modify: `README.md`

- [ ] **Step 1: Write the failing e2e assertions**

```ts
await page.goto("/login");
await page.getByLabel("邮箱").fill("hr@example.com");
await page.getByLabel("密码").fill("password123");
await page.getByRole("button", { name: "登录" }).click();
await expect(page.getByText("今日工作台")).toBeVisible();
await page.getByText("岗位管理").click();
await expect(page.getByText("按匹配度排序")).toBeVisible();
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:e2e`
Expected: FAIL until the new flows exist

- [ ] **Step 3: Update README with prototype-aligned routes**

```md
## Key routes
- `/dashboard`
- `/jobs/:id`
- `/jobs/:id/resumes/upload`
- `/jobs/:id/resumes/:resumeId`
- `/interview/:token`
```

- [ ] **Step 4: Run verification suite**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS

Run: `npm run test:e2e`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/e2e/recruitment-smoke.spec.ts README.md
git commit -m "chore: verify prototype aligned flow"
```

## Self-Review

- Spec coverage:
  - 覆盖了脑暴稿中的概览、岗位详情、上传、简历详情、候选人 AI 面试、报告、面试官视角、人资谈薪。
  - 飞书通知仍然保留为后续扩展，不在本轮实现里强行接入。
- Placeholder scan:
  - 无 `TODO` / `TBD` / “similar to” 类型占位。
- Type consistency:
  - `InterviewQuestion`、`ResumeNote`、`AiInterview` 与页面/API/seed 任务保持一致命名。
