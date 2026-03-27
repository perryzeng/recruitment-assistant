# Navigation And Candidate Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 删除原型占位导航入口，使用真实统计驱动主菜单 badge，并在候选人页提供直接删除功能。

**Architecture:** 新增一个服务端导航统计读取层，供 `AppShell`/`Sidebar` 渲染主菜单。候选人删除直接复用现有简历删除按钮组件，仅扩展文案与跳转配置。概览页移除不再需要的快捷入口区块。

**Tech Stack:** Next.js App Router, React Server Components, Vitest, existing resume deletion API

---

### Task 1: Lock The UI Contract With Tests

**Files:**
- Modify: `tests/integration/app-shell.test.tsx`
- Modify: `tests/integration/dashboard-page.test.tsx`
- Modify: `tests/integration/candidates-page.test.tsx`

- [ ] Add failing assertions for no “功能入口”, no “快捷入口”, dynamic badges, and candidate delete button.

### Task 2: Make Sidebar Data-Driven

**Files:**
- Create: `lib/navigation/get-sidebar-data.ts`
- Modify: `components/app/sidebar.tsx`
- Modify: `components/app/app-shell.tsx`
- Modify: `app/(dashboard)/layout.tsx`

- [ ] Implement a server-side nav data loader and thread it into `Sidebar`.

### Task 3: Add Candidate Deletion Action

**Files:**
- Modify: `components/resumes/delete-resume-button.tsx`
- Modify: `app/(dashboard)/candidates/page.tsx`
- Modify: `lib/candidates/get-candidates.ts`

- [ ] Reuse the existing resume deletion button in candidate cards with candidate-specific copy and redirect.

### Task 4: Remove Dashboard Shortcut Card

**Files:**
- Modify: `app/(dashboard)/dashboard/page.tsx`

- [ ] Remove the shortcut card and keep the dashboard layout balanced.

### Task 5: Verify

**Files:**
- N/A

- [ ] Run `npm test`
- [ ] Run `npm run build`
