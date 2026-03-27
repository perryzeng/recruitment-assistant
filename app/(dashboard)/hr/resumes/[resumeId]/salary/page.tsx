import Link from "next/link";
import { notFound } from "next/navigation";
import { HrSalaryReviewForm } from "../../../../../../components/hr/hr-salary-review-form";
import { db } from "../../../../../../lib/db";
import {
  parseSalaryAmount,
  parseSalaryReviewContent,
} from "../../../../../../lib/hr/salary-review";
import { getResumeStatusLabel } from "../../../../../../lib/prototype/labels";

function formatGrowth(currentSalary: string, proposedOffer: string) {
  const currentAmount = parseSalaryAmount(currentSalary);
  const offerAmount = parseSalaryAmount(proposedOffer);

  if (!currentAmount || !offerAmount || currentAmount <= 0) {
    return "待填写";
  }

  const growth = Math.round(((offerAmount - currentAmount) / currentAmount) * 100);

  return `${growth >= 0 ? "+" : ""}${growth}%`;
}

export default async function HrSalaryPage({
  params,
}: {
  params: Promise<{ resumeId: string }>;
}) {
  const { resumeId } = await params;
  const resume = await db.resume.findUnique({
    where: { id: resumeId },
    include: {
      job: true,
      notes: {
        where: {
          stage: "人资评价",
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

  const latestReview = resume.notes[0]
    ? parseSalaryReviewContent(resume.notes[0].content)
    : {
        currentSalary: "",
        expectedSalary: "",
        proposedOffer: "",
        decision: "",
        summary: "",
      };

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
                  {resume.job.title} · {getResumeStatusLabel(resume.status)} · AI 匹配 {resume.matchScore ?? "--"}%
                </div>
              </div>
              <div className="candidate-score">
                <div className="candidate-score-num">{resume.matchScore ?? "--"}%</div>
                <div className="candidate-score-label">AI 匹配度</div>
              </div>
            </div>
            <div className="salary-overview-grid">
              <div className="salary-metric">
                <span>当前薪资</span>
                <strong>{latestReview.currentSalary || "未填写"}</strong>
              </div>
              <div className="salary-metric salary-metric-highlight">
                <span>期望薪资</span>
                <strong>{latestReview.expectedSalary || "未填写"}</strong>
              </div>
              <div className="salary-metric salary-metric-success">
                <span>建议涨幅</span>
                <strong>{formatGrowth(latestReview.currentSalary, latestReview.proposedOffer)}</strong>
              </div>
            </div>
          </section>

          <section className="surface-card">
            <div className="surface-card-header gradient-header">
              <div className="surface-card-title surface-card-title-light">最新谈薪概览</div>
              <div className="surface-card-note">来自最近一条已提交的人资评价</div>
            </div>
            <div className="salary-suggestion-card">
              <div className="salary-range-label">建议 Offer</div>
              <div className="salary-range-value">{latestReview.proposedOffer || "待填写"}</div>
              <div className="salary-range-note">
                {latestReview.decision
                  ? `当前结论：${latestReview.decision}`
                  : "还没有已提交的人资评价"}
              </div>
            </div>
            <div className="salary-rationale-list">
              <div className="rationale-item">
                <span className="neutral-tag">当前薪资</span>
                <p>{latestReview.currentSalary || "暂无记录"}</p>
              </div>
              <div className="rationale-item">
                <span className="neutral-tag">期望薪资</span>
                <p>{latestReview.expectedSalary || "暂无记录"}</p>
              </div>
              <div className="rationale-item">
                <span className="neutral-tag">综合印象</span>
                <p>{latestReview.summary || "暂无记录"}</p>
              </div>
            </div>
          </section>

          <section className="surface-card">
            <div className="surface-card-header">
              <div className="surface-card-title">谈薪话术参考</div>
            </div>
            <div className="talking-points">
              <article className="talking-point talking-point-blue">
                <div className="talking-point-title">开场锚定</div>
                <p>我们综合评估了您的经验背景和面试表现，当前能提供的区间是 30K - 32K。</p>
              </article>
              <article className="talking-point talking-point-green">
                <div className="talking-point-title">坚持 35K 时</div>
                <p>可承诺 3 个月评估一次调薪，只要表现达标，能够快速进入更高区间。</p>
              </article>
              <article className="talking-point talking-point-orange">
                <div className="talking-point-title">福利补差价</div>
                <p>结合年终奖、带薪年假、培训补贴与弹性制度，综合年包竞争力仍在市场中高位。</p>
              </article>
            </div>
          </section>
        </section>

        <aside className="prototype-side-column">
          <section className="surface-card interviewer-panel">
            <div className="surface-card-header">
              <div className="surface-card-title">价值观与综合能力</div>
            </div>
            <div className="question-stack compact-stack">
              {[
                "候选人对薪资区间的底线和可接受弹性分别是多少？",
                "如果 Offer 低于预期，候选人更在意现金还是成长空间？",
                "候选人的入职时间和现公司离职风险是否已经确认？",
                "是否需要补充说明晋升、调薪周期或试用期目标？",
              ].map((item) => (
                <article key={item} className="prompt-card">
                  <div className="prompt-title">{item}</div>
                </article>
              ))}
            </div>
            <HrSalaryReviewForm
              resumeId={resume.id}
              initialValues={latestReview}
              existingReviews={existingReviews}
            />
            <div className="prototype-header-actions">
              <Link href={`/jobs/${resume.jobId}/resumes/${resume.id}`} className="secondary-link-button">
                返回简历详情
              </Link>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
