"use client";

import { Fragment, createElement } from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteResumeButton({
  resumeId,
  redirectTo,
  buttonLabel = "删除简历",
  confirmMessage = "确认删除这份简历吗？相关面试和题库也会一起删除。",
  errorMessage = "删除简历失败，请稍后重试",
}: {
  resumeId: string;
  redirectTo: string;
  buttonLabel?: string;
  confirmMessage?: string;
  errorMessage?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    const confirmed = window.confirm(confirmMessage);

    if (!confirmed) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/resumes/${resumeId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("delete failed");
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError(errorMessage);
      setPending(false);
    }
  }

  return createElement(
    Fragment,
    null,
    createElement(
      "button",
      {
        type: "button",
        className: "secondary-button destructive-button",
        onClick: handleClick,
        disabled: pending,
      },
      pending ? "删除中..." : buttonLabel,
    ),
    error
      ? createElement("span", { className: "surface-card-note" }, error)
      : null,
  );
}
