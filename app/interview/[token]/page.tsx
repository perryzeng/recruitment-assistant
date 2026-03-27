import { notFound } from "next/navigation";
import { InterviewClient } from "./interview-client";
import { loadInterviewViewModel } from "../../../lib/interviews/get-interview";

export default async function InterviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const interview = await loadInterviewViewModel(token);

  if (!interview) {
    notFound();
  }

  return <InterviewClient interview={interview} />;
}
