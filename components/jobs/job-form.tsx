"use client";

import type { FormEvent } from "react";
import { createElement, useState } from "react";

type DepartmentOption = {
  id: string;
  name: string;
};

type JobFormProps = {
  departments: DepartmentOption[];
};

export function JobForm({ departments }: JobFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const formData = new FormData(event.currentTarget);
      const payload = {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        requirements: String(formData.get("requirements") ?? ""),
        departmentId: String(formData.get("departmentId") ?? ""),
      };

      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        setError(body?.error ?? "提交失败，请稍后重试");
        return;
      }

      window.location.assign("/jobs");
    } catch {
      setError("提交失败，请稍后重试");
    } finally {
      setPending(false);
    }
  }

  return createElement(
    "form",
    { className: "job-form", onSubmit: handleSubmit },
    createElement("label", { htmlFor: "title" }, "职位名称"),
    createElement("input", {
      id: "title",
      name: "title",
      type: "text",
      required: true,
    }),
    createElement("label", { htmlFor: "description" }, "岗位描述"),
    createElement("textarea", {
      id: "description",
      name: "description",
      required: true,
    }),
    createElement("label", { htmlFor: "requirements" }, "任职要求"),
    createElement("textarea", {
      id: "requirements",
      name: "requirements",
      required: true,
    }),
    createElement("label", { htmlFor: "departmentId" }, "所属部门"),
    createElement(
      "select",
      {
        id: "departmentId",
        name: "departmentId",
        required: true,
        defaultValue: "",
      },
      createElement("option", { value: "" }, "请选择部门"),
      ...departments.map((department) =>
        createElement(
          "option",
          { key: department.id, value: department.id },
          department.name,
        ),
      ),
    ),
    error ? createElement("p", { className: "form-error" }, error) : null,
    createElement(
      "button",
      { type: "submit", disabled: pending },
      pending ? "提交中..." : "创建岗位",
    ),
  );
}
