"use client";

import { createElement, useState } from "react";
import { useRouter } from "next/navigation";

export function SystemUserStatusButton({
  userId,
  nextStatus,
  nextStatusLabel,
}: {
  userId: string;
  nextStatus: "ACTIVE" | "DISABLED";
  nextStatusLabel: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/system/users/${userId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        throw new Error("system user status failed");
      }

      router.refresh();
    } catch {
      setError("更新用户状态失败，请稍后重试");
      setPending(false);
    }
  }

  return createElement(
    "div",
    null,
    createElement(
      "button",
      {
        type: "button",
        className: "secondary-link-button",
        disabled: pending,
        onClick: handleClick,
      },
      pending ? "处理中..." : nextStatusLabel,
    ),
    error ? createElement("span", { className: "surface-card-note" }, error) : null,
  );
}
