import Link from "next/link";
import { notFound } from "next/navigation";
import { StartInterviewButton } from "../../../../../../components/resumes/start-interview-button";
import { DeleteResumeButton } from "../../../../../../components/resumes/delete-resume-button";
import { ResumeNoteForm } from "../../../../../../components/resumes/resume-note-form";
import { ResumeQuestionForm } from "../../../../../../components/resumes/resume-question-form";
import { db } from "../../../../../../lib/db";
import {
  getQuestionCategoryLabel,
  getRecommendationLabel,
  getResumeStatusLabel,
  readStringList,
} from "../../../../../../lib/prototype/labels";
import { buildResumeFileHref } from "../../../../../../lib/resumes/build-resume-file-href";

export default async function ResumeDetailPage({
  params,
}: {
  params: Promise<{ id: string; resumeId: string }>;
}) {
  const { id, resumeId } = await params;
  const resume = await db.resume.findUnique({
    where: { id: resumeId },
    include: {
      job: {
        include: {
          department: true,
        },
      },
      assignedTo: true,
      interviewer: true,
      uploadedBy: true,
      notes: {
        include: {
          author: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      questions: {
        orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
      },
      interviews: {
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
  const latestInterview = resume.interviews[0] ?? null;
  const groupedQuestions = resume.questions.reduce<Record<string, typeof resume.questions>>(
    (groups, question) => {
      groups[question.category] ??= [];
      groups[question.category].push(question);
      return groups;
    },
    {},
  );

  return (
    <main className="prototype-page">
      <section className="prototype-split-page">
        <section className="prototype-side-column sticky-column">
          <section className="candidate-card">
            <div className="candidate-card-top">
              <div className="candidate-avatar">{resume.candidateName.slice(0, 1)}</div>
              <div className="candidate-identity">
                <div className="candidate-name">{resume.candidateName}</div>
                <div className="candidate-meta">
                  {resume.job.department.name} · 上传于{" "}
                  {new Intl.DateTimeFormat("zh-CN", {
                    month: "numeric",
                    day: "numeric",
                  }).format(resume.uploadedAt)}
                </div>
                <div className="candidate-meta">
                  上传人 {resume.uploadedBy?.name ?? "未知"}
                  {resume.uploaderNote ? ` · ${resume.uploaderNote}` : ""}
                </div>
              </div>
              <div className="candidate-score">
                <div className="candidate-score-num">{resume.matchScore ?? "--"}%</div>
                <div className="candidate-score-label">匹配度</div>
              </div>
            </div>
            <div className="profile-field-grid">
              <div className="profile-field">
                <span>当前状态</span>
                <strong>{getResumeStatusLabel(resume.status)}</strong>
              </div>
              <div className="profile-field">
                <span>跟进人</span>
                <strong>{resume.assignedTo?.name ?? "未分配"}</strong>
              </div>
              <div className="profile-field">
                <span>面试官</span>
                <strong>{resume.interviewer?.name ?? "未分配"}</strong>
              </div>
              <div className="profile-field">
                <span>AI 面试</span>
                <strong>{getRecommendationLabel(latestInterview?.recommendation)}</strong>
              </div>
            </div>
            <div className="prototype-header-actions">
              <Link href={`/jobs/${id}`} className="secondary-link-button">
                返回简历列表
              </Link>
              {resume.filePath ? (
                <a
                  href={buildResumeFileHref(resume.id)}
                  className="secondary-link-button"
                  target="_blank"
                  rel="noreferrer"
                >
                  查看原始简历
                </a>
              ) : null}
            </div>
            <div className="prototype-header-actions">
              <Link href={`/interviewer/resumes/${resume.id}`} className="secondary-link-button">
                面试官视角
              </Link>
              <Link href={`/hr/resumes/${resume.id}/salary`} className="secondary-link-button">
                人资谈薪
              </Link>
            </div>
            <div className="prototype-header-actions">
              <DeleteResumeButton resumeId={resume.id} redirectTo={`/jobs/${id}`} />
            </div>
            <div className="prototype-header-actions">
              {latestInterview ? (
                <>
                  <Link href={`/interview/${latestInterview.token}`} className="topbar-btn">
                    候选人面试页
                  </Link>
                  <Link href={`/interviews/${latestInterview.token}/report`} className="secondary-link-button">
                    AI 面试报告
                  </Link>
                </>
              ) : (
                <StartInterviewButton resumeId={resume.id} />
              )}
            </div>
          </section>

          <section className="surface-card analysis-card">
            <div className="surface-card-header">
              <div className="surface-card-title">AI 综合评估</div>
            </div>
            <div className="analysis-body-text">{resume.aiSummary ?? "暂无 AI 分析结果"}</div>
          </section>

          <section className="surface-card analysis-card">
            <div className="surface-card-header">
              <div className="surface-card-title">优势</div>
            </div>
            <div className="signal-list signal-list-positive">
              {pros.length === 0 ? <p>暂无</p> : pros.map((item) => <p key={item}>{item}</p>)}
            </div>
          </section>

          <section className="surface-card analysis-card">
            <div className="surface-card-header">
              <div className="surface-card-title">待确认</div>
            </div>
            <div className="signal-list signal-list-warning">
              {cons.length === 0 ? <p>暂无</p> : cons.map((item) => <p key={item}>{item}</p>)}
            </div>
          </section>
        </section>

        <section className="prototype-main-column">
          <section className="surface-card">
            <div className="surface-card-header">
              <div className="surface-card-title">面试题库</div>
              <div className="surface-card-note">⭐ 标记与简历经历直接相关的追问</div>
            </div>
            <ResumeQuestionForm resumeId={resume.id} />
            <div className="question-category-stack">
              {Object.entries(groupedQuestions).map(([category, questions]) => (
                <section key={category} className="question-category-card">
                  <div className="question-category-header">
                    {getQuestionCategoryLabel(category)} <span>({questions.length} 题)</span>
                  </div>
                  <div className="question-stack">
                    {questions.map((question) => (
                      <article key={question.id} className="question-card">
                        <div className="question-badges">
                          {question.isResumeRelated ? (
                            <span className="resume-related-badge">⭐ 简历相关</span>
                          ) : (
                            <span className="common-badge">通用</span>
                          )}
                        </div>
                        <div className="question-title">{question.question}</div>
                        {question.answer ? (
                          <div className="question-answer">参考答案：{question.answer}</div>
                        ) : null}
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>

          <section className="surface-card">
            <ResumeNoteForm
              resumeId={resume.id}
              existingNotes={resume.notes.map((note) => ({
                id: note.id,
                authorName: note.author.name,
                createdLabel: new Intl.DateTimeFormat("zh-CN", {
                  month: "numeric",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(note.createdAt),
                stage: note.stage,
                content: note.content,
              }))}
            />
          </section>
        </section>
      </section>
    </main>
  );
}
