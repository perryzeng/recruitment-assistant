import Link from "next/link";
import { notFound } from "next/navigation";
import { InterviewerReviewForm } from "../../../../../components/interviews/interviewer-review-form";
import { db } from "../../../../../lib/db";
import {
  getQuestionCategoryLabel,
  getResumeStatusLabel,
  readStringList,
} from "../../../../../lib/prototype/labels";

export const dynamic = "force-dynamic";

export default async function InterviewerResumePage({
  params,
}: {
  params: Promise<{ resumeId: string }>;
}) {
  const { resumeId } = await params;
  const resume = await db.resume.findUnique({
    where: { id: resumeId },
    include: {
      job: { include: { department: true } },
      interviewer: true,
      questions: { orderBy: [{ category: "asc" }, { sortOrder: "asc" }] },
      notes: {
        where: {
          stage: "面试评价",
        },
        include: {
          author: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!resume) {
    notFound();
  }

  const pros = readStringList(resume.aiPros);
  const cons = readStringList(resume.aiCons);
  const existingReviews = resume.notes.map((note) => ({
    id: note.id,
    authorName: note.author.name,
    createdLabel: new Intl.DateTimeFormat("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(note.createdAt),
    content: note.content,
  }));

  return (
    <main className="prototype-page">
      <section className="prototype-split-page">
        <section className="prototype-main-column">
          <section className="candidate-card">
            <div className="candidate-card-top">
              <div className="candidate-avatar">{resume.candidateName.slice(0, 1)}</div>
              <div className="candidate-identity">
                <div className="candidate-name">{resume.candidateName}</div>
                <div className="candidate-meta">
                  {resume.job.title} · {resume.job.department.name}
                </div>
              </div>
              <div className="candidate-score">
                <div className="candidate-score-num">{resume.matchScore ?? "--"}%</div>
                <div className="candidate-score-label">匹配度</div>
              </div>
            </div>
            <div className="candidate-actions">
              <span className="status-pill pill-warn">{getResumeStatusLabel(resume.status)}</span>
              <span className="neutral-tag">
                面试官：{resume.interviewer?.name ?? "未分配"}
              </span>
              <Link href={`/jobs/${resume.jobId}/resumes/${resume.id}`} className="secondary-link-button">
                查看完整简历
              </Link>
            </div>
          </section>

          <section className="surface-card">
            <div className="surface-card-header">
              <div className="surface-card-title">AI 评估摘要</div>
            </div>
            <div className="analysis-grid-two">
              <div className="analysis-text-box">
                <p>{resume.aiSummary ?? "暂无 AI 评估结果。"}</p>
              </div>
              <div className="signal-grid">
                <div className="signal-card signal-positive">
                  <div className="signal-title">优势</div>
                  {pros.length === 0 ? <p>暂无</p> : pros.map((item) => <p key={item}>{item}</p>)}
                </div>
                <div className="signal-card signal-warning">
                  <div className="signal-title">待确认</div>
                  {cons.length === 0 ? <p>暂无</p> : cons.map((item) => <p key={item}>{item}</p>)}
                </div>
              </div>
            </div>
          </section>

          <section className="surface-card">
            <div className="surface-card-header">
              <div className="surface-card-title">面试参考题库</div>
            </div>
            <div className="question-stack">
              {resume.questions.map((question) => (
                <article key={question.id} className="question-card">
                  <div className="question-badges">
                    <span className="category-badge">{getQuestionCategoryLabel(question.category)}</span>
                    {question.isResumeRelated ? (
                      <span className="resume-related-badge">⭐ 简历相关</span>
                    ) : (
                      <span className="common-badge">通用</span>
                    )}
                  </div>
                  <div className="question-title">{question.question}</div>
                  {question.answer ? <div className="question-answer">{question.answer}</div> : null}
                </article>
              ))}
            </div>
          </section>
        </section>

        <aside className="prototype-side-column">
          <InterviewerReviewForm
            resumeId={resume.id}
            existingReviews={existingReviews}
          />
        </aside>
      </section>
    </main>
  );
}
