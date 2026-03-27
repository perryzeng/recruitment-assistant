# System Management Backoffice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有招聘后台中新增并列的系统管理后台，补齐首页入口、账号治理、角色级权限、双域报表与基础系统配置。

**Architecture:** 继续沿用现有 Next.js App Router + Prisma + NextAuth 架构，在不推翻招聘业务流程的前提下扩展 `User` 治理字段、增加系统管理聚合查询层，并把登录后壳升级为“招聘业务 + 系统管理”双分组导航。权限继续采用显式角色判断函数，页面以服务端数据读取层驱动，避免把聚合逻辑散落在路由组件中。

**Tech Stack:** Next.js App Router, React Server Components, Prisma, PostgreSQL, NextAuth Credentials, Vitest

---

### Task 1: Expand The Data Model For System Management

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20260327180000_system_management_backoffice/migration.sql`
- Modify: `prisma/seed.ts`
- Create: `tests/unit/data/system-management-schema-shape.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("system management schema shape", () => {
  it("adds account governance fields and audit logging", () => {
    const schema = readFileSync(
      new URL("../../../prisma/schema.prisma", import.meta.url),
      "utf8",
    );

    expect(schema).toContain("enum UserStatus");
    expect(schema).toContain("ACTIVE");
    expect(schema).toContain("DISABLED");
    expect(schema).toContain("status             UserStatus");
    expect(schema).toContain("lastLoginAt        DateTime?");
    expect(schema).toContain("model UserAuditLog");
    expect(schema).toContain("action             UserAuditAction");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/data/system-management-schema-shape.test.ts`
Expected: FAIL because `UserStatus`, `lastLoginAt`, and `UserAuditLog` do not exist yet

- [ ] **Step 3: Update Prisma schema**

```prisma
enum UserStatus {
  ACTIVE
  DISABLED
}

enum UserAuditAction {
  LOGIN
  ENABLE
  DISABLE
  ROLE_CHANGED
  PASSWORD_RESET
}

model User {
  id               String         @id @default(cuid())
  name             String
  email            String         @unique
  passwordHash     String
  role             Role
  status           UserStatus     @default(ACTIVE)
  lastLoginAt      DateTime?
  departmentId     String?
  department       Department?    @relation(fields: [departmentId], references: [id])
  createdAt        DateTime       @default(now())
  jobs             Job[]          @relation("JobCreator")
  assignedResumes  Resume[]       @relation("ResumeAssignee")
  interviewResumes Resume[]       @relation("ResumeInterviewer")
  uploadedResumes  Resume[]       @relation("ResumeUploader")
  resumeNotes      ResumeNote[]
  auditLogs        UserAuditLog[] @relation("AuditActor")
}

model UserAuditLog {
  id          String          @id @default(cuid())
  targetUserId String
  targetUser  User            @relation(fields: [targetUserId], references: [id])
  actorUserId String?
  actorUser   User?           @relation("AuditActor", fields: [actorUserId], references: [id])
  action      UserAuditAction
  detail      String?
  createdAt   DateTime        @default(now())
}
```

- [ ] **Step 4: Add migration SQL**

```sql
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');
CREATE TYPE "UserAuditAction" AS ENUM ('LOGIN', 'ENABLE', 'DISABLE', 'ROLE_CHANGED', 'PASSWORD_RESET');

ALTER TABLE "User"
ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN "lastLoginAt" TIMESTAMP(3);

CREATE TABLE "UserAuditLog" (
  "id" TEXT NOT NULL,
  "targetUserId" TEXT NOT NULL,
  "actorUserId" TEXT,
  "action" "UserAuditAction" NOT NULL,
  "detail" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserAuditLog_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "UserAuditLog"
ADD CONSTRAINT "UserAuditLog_targetUserId_fkey"
FOREIGN KEY ("targetUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "UserAuditLog"
ADD CONSTRAINT "UserAuditLog_actorUserId_fkey"
FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
```

- [ ] **Step 5: Extend seed data**

```ts
await prisma.user.upsert({
  where: { email: "admin@example.com" },
  create: {
    name: "系统管理员",
    email: "admin@example.com",
    passwordHash,
    role: "ADMIN",
    status: "ACTIVE",
    lastLoginAt: new Date("2026-03-27T08:00:00.000Z"),
    departmentId: department.id,
  },
  update: {
    name: "系统管理员",
    role: "ADMIN",
    status: "ACTIVE",
    lastLoginAt: new Date("2026-03-27T08:00:00.000Z"),
    departmentId: department.id,
  },
});

await prisma.userAuditLog.createMany({
  data: [
    {
      targetUserId: hrManager.id,
      actorUserId: hrManager.id,
      action: "LOGIN",
      detail: "Seeded recent login for dashboard metrics",
    },
    {
      targetUserId: recruiter.id,
      actorUserId: hrManager.id,
      action: "ROLE_CHANGED",
      detail: "Validated recruiter role assignment",
    },
  ],
});
```

- [ ] **Step 6: Run tests and generate Prisma client**

Run: `npx vitest run tests/unit/data/system-management-schema-shape.test.ts`
Expected: PASS

Run: `npm run prisma:generate`
Expected: PASS

### Task 2: Add Role-Based Access Helpers And Auth Audit Updates

**Files:**
- Modify: `auth.ts`
- Modify: `lib/access/roles.ts`
- Create: `tests/unit/access/system-management-roles.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import {
  canAccessSystemOverview,
  canManageSystemUsers,
  canViewRecruitmentReports,
  canViewSystemReports,
} from "../../../lib/access/roles";

describe("system management role access", () => {
  it("allows only admin and hr manager into protected system areas", () => {
    expect(canAccessSystemOverview("ADMIN")).toBe(true);
    expect(canAccessSystemOverview("HR_MANAGER")).toBe(true);
    expect(canAccessSystemOverview("RECRUITER")).toBe(false);
    expect(canManageSystemUsers("ADMIN")).toBe(true);
    expect(canManageSystemUsers("HR_MANAGER")).toBe(false);
    expect(canViewSystemReports("HR_MANAGER")).toBe(true);
    expect(canViewSystemReports("RECRUITER")).toBe(false);
    expect(canViewRecruitmentReports("RECRUITER")).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/access/system-management-roles.test.ts`
Expected: FAIL because the new access helpers are missing

- [ ] **Step 3: Add explicit access helpers**

```ts
import type { Role } from "@prisma/client";

export function canAccessSystemOverview(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER";
}

export function canManageSystemUsers(role: Role) {
  return role === "ADMIN";
}

export function canViewSystemReports(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER";
}

export function canViewRecruitmentReports(role: Role) {
  return role === "ADMIN" || role === "HR_MANAGER" || role === "RECRUITER";
}
```

- [ ] **Step 4: Update auth callbacks to persist login governance data**

```ts
const user = await db.user.findUnique({
  where: { email },
});

if (!user || user.status === "DISABLED") {
  return null;
}

const passwordMatches = await compare(password, user.passwordHash);

if (!passwordMatches) {
  return null;
}

await db.user.update({
  where: { id: user.id },
  data: { lastLoginAt: new Date() },
});

await db.userAuditLog.create({
  data: {
    targetUserId: user.id,
    actorUserId: user.id,
    action: "LOGIN",
  },
});
```

- [ ] **Step 5: Run role access tests**

Run: `npx vitest run tests/unit/access/system-management-roles.test.ts tests/unit/access/roles.test.ts`
Expected: PASS

### Task 3: Rebuild Global Navigation And Homepage Entry

**Files:**
- Modify: `lib/navigation/get-sidebar-data.ts`
- Modify: `components/app/sidebar.tsx`
- Modify: `components/app/topbar.tsx`
- Modify: `components/app/app-shell.tsx`
- Modify: `app/page.tsx`
- Modify: `app/(dashboard)/layout.tsx`
- Modify: `tests/integration/app-shell.test.tsx`
- Create: `tests/integration/home-page-system-entry.test.tsx`

- [ ] **Step 1: Write the failing tests**

```ts
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../lib/navigation/get-sidebar-data", () => ({
  getSidebarData: vi.fn(async () => ({
    sections: [
      {
        title: "招聘业务",
        items: [{ label: "业务概览", href: "/business-overview", icon: "📊", badge: null }],
      },
      {
        title: "系统管理",
        items: [{ label: "系统总览", href: "/dashboard", icon: "🛠", badge: null }],
      },
    ],
  })),
}));

describe("app shell navigation", () => {
  it("renders recruitment and system sections", async () => {
    const { AppShell } = await import("../../components/app/app-shell");
    const html = renderToStaticMarkup(await AppShell({ title: "系统总览", children: "content" }));

    expect(html).toContain("招聘业务");
    expect(html).toContain("系统管理");
    expect(html).toContain("系统总览");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/integration/app-shell.test.tsx tests/integration/home-page-system-entry.test.tsx`
Expected: FAIL because the shell still exposes a single recruitment menu and the home page still markets only recruitment

- [ ] **Step 3: Make sidebar data domain-aware**

```ts
return {
  sections: [
    {
      title: "招聘业务",
      items: [
        { label: "业务概览", href: "/business-overview", icon: "📊", badge: null },
        { label: "岗位管理", href: "/jobs", icon: "💼", badge: String(jobCount) },
        { label: "候选人管理", href: "/candidates", icon: "👥", badge: String(candidateCount) },
        { label: "面试日程", href: "/schedule", icon: "📅", badge: String(interviewCount) },
      ],
    },
    {
      title: "系统管理",
      items: [
        { label: "系统总览", href: "/dashboard", icon: "🛠", badge: null },
        { label: "后台用户", href: "/system/users", icon: "👤", badge: String(userCount) },
        { label: "业务人员", href: "/system/people", icon: "🧩", badge: null },
        { label: "角色权限", href: "/system/roles", icon: "🔐", badge: String(roleCount) },
        { label: "统计报表", href: "/system/reports", icon: "📈", badge: null },
        { label: "系统配置", href: "/system/settings", icon: "⚙️", badge: null },
      ],
    },
  ],
};
```

- [ ] **Step 4: Update topbar and public home page copy**

```tsx
<h1>招聘业务与系统管理一体化后台</h1>
<p>
  同时覆盖岗位招聘流程、后台用户治理、角色权限与双域统计报表。
</p>
<div className="landing-actions">
  <Link href="/login">进入登录</Link>
  <Link href="/dashboard">进入后台</Link>
  <Link href="/system/reports">查看后台模块</Link>
</div>
```

- [ ] **Step 5: Run the navigation and homepage tests**

Run: `npx vitest run tests/integration/app-shell.test.tsx tests/integration/home-page-system-entry.test.tsx`
Expected: PASS

### Task 4: Replace The Logged-In Dashboard With System Overview

**Files:**
- Create: `lib/system/get-system-overview-data.ts`
- Modify: `app/(dashboard)/dashboard/page.tsx`
- Create: `app/(dashboard)/business-overview/page.tsx`
- Modify: `tests/integration/dashboard-page.test.tsx`
- Create: `tests/integration/business-overview-page.test.tsx`

- [ ] **Step 1: Write the failing tests**

```ts
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import DashboardPage from "../../app/(dashboard)/dashboard/page";

describe("system overview page", () => {
  it("renders system governance and recruitment metrics", () => {
    const html = renderToStaticMarkup(<DashboardPage />);

    expect(html).toContain("后台用户总数");
    expect(html).toContain("启用账号数");
    expect(html).toContain("招聘经营趋势");
    expect(html).toContain("最近账号变更");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/integration/dashboard-page.test.tsx tests/integration/business-overview-page.test.tsx`
Expected: FAIL because `/dashboard` still renders recruitment-only mock cards and `/business-overview` does not exist

- [ ] **Step 3: Build a dedicated overview data loader**

```ts
export async function getSystemOverviewData() {
  const [userCount, activeUserCount, departmentCount, jobCount, candidateCount, interviewCount] =
    await Promise.all([
      db.user.count(),
      db.user.count({ where: { status: "ACTIVE" } }),
      db.department.count(),
      db.job.count(),
      db.resume.count(),
      db.aiInterview.count({ where: { status: "IN_PROGRESS" } }),
    ]);

  const recentAuditLogs = await db.userAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { targetUser: true, actorUser: true },
  });

  return {
    metrics: { userCount, activeUserCount, departmentCount, jobCount, candidateCount, interviewCount },
    recentAuditLogs,
  };
}
```

- [ ] **Step 4: Move the old dashboard into business overview**

```tsx
export default async function BusinessOverviewPage() {
  const data = await getBusinessOverviewData();

  return (
    <main className="dashboard-shell">
      <section className="stats-grid">{/* existing recruitment cards */}</section>
      <section className="dashboard-content-grid">{/* existing recruitment lists */}</section>
    </main>
  );
}
```

- [ ] **Step 5: Run the overview page tests**

Run: `npx vitest run tests/integration/dashboard-page.test.tsx tests/integration/business-overview-page.test.tsx`
Expected: PASS

### Task 5: Build System Management CRUD And Reporting Pages

**Files:**
- Create: `lib/system/get-system-users.ts`
- Create: `lib/system/get-business-people.ts`
- Create: `lib/system/get-role-permission-view.ts`
- Create: `lib/system/get-system-reports.ts`
- Create: `lib/system/get-system-settings.ts`
- Create: `app/(dashboard)/system/users/page.tsx`
- Create: `app/(dashboard)/system/people/page.tsx`
- Create: `app/(dashboard)/system/roles/page.tsx`
- Create: `app/(dashboard)/system/reports/page.tsx`
- Create: `app/(dashboard)/system/settings/page.tsx`
- Create: `app/api/system/users/route.ts`
- Create: `app/api/system/users/[id]/route.ts`
- Create: `tests/integration/system-users-page.test.tsx`
- Create: `tests/integration/system-reports-page.test.tsx`
- Create: `tests/integration/system-roles-page.test.tsx`

- [ ] **Step 1: Write the failing tests**

```ts
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SystemUsersPage from "../../app/(dashboard)/system/users/page";

describe("system users page", () => {
  it("renders account governance controls", async () => {
    const html = renderToStaticMarkup(await SystemUsersPage({ searchParams: Promise.resolve({}) }));

    expect(html).toContain("后台用户");
    expect(html).toContain("账号状态");
    expect(html).toContain("最近登录");
    expect(html).toContain("新增账号");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/integration/system-users-page.test.tsx tests/integration/system-reports-page.test.tsx tests/integration/system-roles-page.test.tsx`
Expected: FAIL because the system management pages and loaders do not exist

- [ ] **Step 3: Build the users and people loaders**

```ts
export async function getSystemUsers(filters: { q?: string; role?: string; status?: string }) {
  return db.user.findMany({
    where: {
      name: filters.q ? { contains: filters.q, mode: "insensitive" } : undefined,
      role: filters.role ? (filters.role as Role) : undefined,
      status: filters.status ? (filters.status as UserStatus) : undefined,
    },
    include: { department: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBusinessPeople() {
  const [candidates, interviewers] = await Promise.all([
    db.resume.findMany({ include: { job: { include: { department: true } } } }),
    db.user.findMany({ where: { role: "INTERVIEWER" }, include: { department: true } }),
  ]);

  return { candidates, interviewers };
}
```

- [ ] **Step 4: Add page-level UI with filters and summaries**

```tsx
<section className="prototype-header-card">
  <div>
    <div className="prototype-title">后台用户</div>
    <p className="prototype-subtitle">统一管理系统登录账号、角色、部门与启停用状态。</p>
  </div>
  <div className="prototype-header-actions">
    <Link href="/system/users/new" className="topbar-btn">新增账号</Link>
  </div>
</section>
```

- [ ] **Step 5: Add protected API handlers for user updates**

```ts
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (!session?.user || !canManageSystemUsers(session.user.role)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json();

  const user = await db.user.update({
    where: { id: (await params).id },
    data: {
      name: body.name,
      role: body.role,
      status: body.status,
      departmentId: body.departmentId,
    },
  });

  return Response.json({ user });
}
```

- [ ] **Step 6: Add reports and settings loaders**

```ts
export async function getSystemReports(range: "7d" | "30d") {
  const since = range === "7d" ? subDays(new Date(), 7) : subDays(new Date(), 30);

  const [roleDistribution, resumeStatusCounts, interviewStatusCounts] = await Promise.all([
    db.user.groupBy({ by: ["role"], _count: { role: true } }),
    db.resume.groupBy({ by: ["status"], _count: { status: true } }),
    db.aiInterview.groupBy({ by: ["status"], _count: { status: true } }),
  ]);

  return { since, roleDistribution, resumeStatusCounts, interviewStatusCounts };
}
```

- [ ] **Step 7: Run the new page tests**

Run: `npx vitest run tests/integration/system-users-page.test.tsx tests/integration/system-reports-page.test.tsx tests/integration/system-roles-page.test.tsx`
Expected: PASS

### Task 6: Verify Access Control, Build, And Regression Coverage

**Files:**
- Modify: `tests/integration/auth/login.test.tsx`
- Modify: `tests/integration/home-page.test.tsx`
- Modify: `tests/integration/candidates-page.test.tsx`
- Modify: `tests/integration/jobs/job-detail-page.test.tsx`

- [ ] **Step 1: Add regression coverage for disabled users and protected routes**

```ts
it("rejects disabled users from signing in", async () => {
  expect(await authorize({ email: "disabled@example.com", password: "password123" })).toBeNull();
});

it("does not expose system user management to recruiter navigation", async () => {
  const html = renderToStaticMarkup(await AppShell({ title: "业务概览", children: "content" }));
  expect(html).not.toContain("/system/users");
});
```

- [ ] **Step 2: Run focused regression tests**

Run: `npx vitest run tests/integration/auth/login.test.tsx tests/integration/home-page.test.tsx tests/integration/app-shell.test.tsx`
Expected: PASS

- [ ] **Step 3: Run full automated verification**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS

### Self-Review

- Spec coverage: plan includes homepage strategy, dual navigation, system overview, system users, business people, role permissions, reports, settings, access control, schema changes, and verification. No spec section is left without a corresponding task.
- Placeholder scan: no `TODO`/`TBD` markers remain; each task names exact files and runnable commands.
- Type consistency: plan consistently uses `UserStatus`, `UserAuditAction`, `UserAuditLog`, `canManageSystemUsers`, `getSystemOverviewData`, and `/system/*` route names.
