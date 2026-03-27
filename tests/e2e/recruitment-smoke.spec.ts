import { expect, test } from "@playwright/test";

test("homepage links route correctly", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "招聘业务 + 系统管理一体化后台" })).toBeVisible();
  await page.getByRole("link", { name: "进入后台" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel("邮箱")).toBeVisible();
});

test("authenticated hiring flow pages render and resume upload works", async ({ page }) => {
  const uploadToken = Date.now();
  const uploadFileName = `赵一鸣-${uploadToken}.pdf`;
  const uploadBuffer = Buffer.from(
    `%PDF-1.4\n% upload-token:${uploadToken}\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 0 >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF`,
  );

  await page.goto("/login");
  await page.getByLabel("邮箱").fill("hr@example.com");
  await page.getByLabel("密码").fill("password123");
  await page.getByRole("button", { name: "登录" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("在招岗位")).toBeVisible();
  await page.getByRole("link", { name: "+ 发布岗位" }).click();
  await expect(page).toHaveURL(/\/jobs\/new$/);
  await page.goto("/dashboard");

  await page.goto("/jobs");
  await expect(page.locator(".prototype-title").filter({ hasText: "岗位管理" })).toBeVisible();
  await page.getByRole("link", { name: "查看详情" }).first().click();

  await expect(page).toHaveURL(/\/jobs\/job_frontend_architect$/);
  await expect(page.locator("#job-summary")).toContainText("高级前端工程师");
  await expect(page.locator("#job-summary")).toContainText("上传简历");
  await page.getByRole("link", { name: /已淘汰/ }).click();
  await expect(page).toHaveURL(/\/jobs\/job_frontend_architect\?filter=rejected$/);
  await expect(page.getByText("暂无简历")).toBeVisible();
  await page.getByRole("link", { name: /全部/ }).click();
  await expect(page).toHaveURL(/\/jobs\/job_frontend_architect$/);
  await expect(page.getByText("陈志远")).toBeVisible();

  await page.goto("/jobs/job_frontend_architect/resumes/upload");
  await expect(page.locator(".prototype-title").filter({ hasText: "上传简历" })).toBeVisible();
  await page.setInputFiles("#files", {
    name: uploadFileName,
    mimeType: "application/pdf",
    buffer: uploadBuffer,
  });
  await page.getByRole("button", { name: /开始上传/ }).click();

  await expect(page).toHaveURL(/\/jobs\/job_frontend_architect\/resumes\/upload$/);
  await expect(page.getByText(/上传完成/)).toBeVisible();
  const uploadedResumeLink = page.getByRole("link", {
    name: /查看已上传简历/,
  }).first();
  await expect(uploadedResumeLink).toBeVisible();
  await uploadedResumeLink.click();

  await expect(page).toHaveURL(/\/jobs\/job_frontend_architect\/resumes\//);
  const resumeFileHref = await page.getByRole("link", { name: "查看原始简历" }).getAttribute("href");
  expect(resumeFileHref).toMatch(/\/api\/resumes\/.*\/file$/);

  await page.goto("/jobs/job_frontend_architect/resumes/resume_chen_zhiyuan");
  await expect(page.locator(".surface-card-title").filter({ hasText: "面试题库" })).toBeVisible();
  await expect(page.locator(".surface-card-title").filter({ hasText: "跟进记录" })).toBeVisible();
  await expect(page.getByRole("link", { name: "候选人面试页" })).toBeVisible();
  await expect(page.getByRole("link", { name: "AI 面试报告", exact: true })).toBeVisible();

  await page.goto("/interview/interview_demo_token");
  await expect(page.getByText("AI 智能面试")).toBeVisible();
  await expect(page.getByRole("link", { name: "查看 AI 面试报告" })).toBeVisible();
});
