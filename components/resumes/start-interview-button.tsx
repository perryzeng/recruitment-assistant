"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StartInterviewButton({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/resumes/${resumeId}/interviews`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("start interview failed");
      }

      const body = (await response.json()) as { token: string };
      router.push(`/interview/${body.token}`);
      router.refresh();
    } catch {
      setError("发起 AI 面试失败，请稍后重试");
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className="topbar-btn" onClick={handleClick} disabled={pending}>
        {pending ? "创建中..." : "发起 AI 面试"}
      </button>
      {error ? <span className="surface-card-note">{error}</span> : null}
    </>
  );
}
