import { notFound } from "next/navigation";
import { createElement } from "react";
import { loadInterviewViewModel } from "../../../../lib/interviews/get-interview";
import { InterviewReportView } from "../../../../lib/interviews/interview-report-view";

export default async function InterviewReportPage({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  const { identifier } = await params;
  const interview = await loadInterviewViewModel(identifier);

  if (!interview) {
    notFound();
  }

  return createElement(InterviewReportView, { interview });
}
