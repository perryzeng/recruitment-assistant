import Link from "next/link";
import { getInterviewSchedule } from "../../../lib/interviews/get-schedule";

export default async function SchedulePage() {
  const view = await getInterviewSchedule();

  return (
    <main className="prototype-page">
      <section className="prototype-header-card">
        <div>
          <div className="prototype-title">面试日程</div>
          <p className="prototype-subtitle">
            集中查看 AI 面试的待开始、进行中和已完成记录，直接进入候选人面试页或报告页。
          </p>
        </div>
        <div className="prototype-header-actions">
          <span className="neutral-tag">总计 {view.summary.total}</span>
          <span className="neutral-tag">待开始 {view.summary.pending}</span>
          <span className="neutral-tag">进行中 {view.summary.active}</span>
          <span className="neutral-tag">已完成 {view.summary.completed}</span>
        </div>
      </section>

      <section className="candidate-list-grid">
        {view.cards.length === 0 ? (
          <div className="surface-card">
            <div className="timeline-empty">当前还没有 AI 面试记录</div>
          </div>
        ) : (
          view.cards.map((card) => (
            <article key={card.id} className="candidate-list-card">
              <div className="candidate-list-main">
                <div className="candidate-list-head">
                  <div className="candidate-avatar">{card.candidateName.slice(0, 1)}</div>
                  <div className="candidate-list-meta">
                    <div className="candidate-name">{card.candidateName}</div>
                    <div className="candidate-meta">
                      {card.jobTitle} · {card.departmentName}
                    </div>
                  </div>
                  <span className={`status-pill pill-${card.statusTone}`}>{card.statusLabel}</span>
                </div>
                <div className="candidate-toolbar">
                  <span className="neutral-tag">跟进人 {card.ownerLabel}</span>
                  <span className="neutral-tag">{card.timeLabel}</span>
                </div>
              </div>
              <div className="candidate-action-grid">
                {card.interviewHref ? (
                  <Link href={card.interviewHref} className="topbar-btn">
                    进入面试
                  </Link>
                ) : null}
                {card.reportHref ? (
                  <Link href={card.reportHref} className="secondary-link-button">
                    查看报告
                  </Link>
                ) : null}
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
