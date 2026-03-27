import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { loadInterviewViewModel } from "../../../../lib/interviews/get-interview";
import {
  buildInterviewReportFromAnswers,
  toPrismaReportJson,
  type SubmittedInterviewAnswer,
} from "../../../../lib/interviews/submit-interview";

function isAnswerList(value: unknown): value is SubmittedInterviewAnswer[] {
  return Array.isArray(value) && value.every((item) => {
    if (!item || typeof item !== "object") {
      return false;
    }

    const record = item as { questionId?: unknown; answer?: unknown };
    return typeof record.questionId === "string" && typeof record.answer === "string";
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const body = (await request.json().catch(() => null)) as
    | {
        action?: "start" | "complete";
        answers?: unknown;
        tabSwitchCount?: unknown;
      }
    | null;

  const interviewView = await loadInterviewViewModel(token);

  if (!interviewView) {
    return NextResponse.json({ error: "Interview not found" }, { status: 404 });
  }

  if (body?.action === "start") {
    const startedAt = new Date();
    await db.aiInterview.update({
      where: { id: interviewView.interview.id },
      data: {
        status: "IN_PROGRESS",
        startedAt,
      },
    });

    return NextResponse.json({
      status: "IN_PROGRESS",
      startedAt: startedAt.toISOString(),
    });
  }

  if (body?.action !== "complete" || !isAnswerList(body.answers)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const answers = body.answers.map((item) => ({
    questionId: item.questionId,
    answer: item.answer.trim(),
  }));

  for (const answer of answers) {
    await db.interviewQuestion.update({
      where: { id: answer.questionId },
      data: { answer: answer.answer },
    });
  }

  const completedAt = new Date();
  const nextTabSwitchCount =
    typeof body.tabSwitchCount === "number" && Number.isFinite(body.tabSwitchCount)
      ? Math.max(0, Math.round(body.tabSwitchCount))
      : interviewView.interview.tabSwitchCount;
  const report = buildInterviewReportFromAnswers(interviewView, answers);

  await db.aiInterview.update({
    where: { id: interviewView.interview.id },
    data: {
      status: "COMPLETED",
      completedAt,
      tabSwitchCount: nextTabSwitchCount,
      recommendation:
        report.recommendation === "PROCEED"
          ? "PROCEED"
          : report.recommendation === "HOLD"
            ? "HOLD"
            : "REJECT",
      report: toPrismaReportJson(report),
    },
  });

  return NextResponse.json({
    status: "COMPLETED",
    completedAt: completedAt.toISOString(),
    report,
  });
}
