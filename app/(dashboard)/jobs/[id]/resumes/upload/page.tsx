import Link from "next/link";
import { notFound } from "next/navigation";
import { ResumeUploadForm } from "../../../../../../components/resumes/resume-upload-form";
import { db } from "../../../../../../lib/db";

export default async function ResumeUploadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await db.job.findUnique({
    where: { id },
    include: {
      department: true,
      _count: {
        select: {
          resumes: true,
        },
      },
    },
  });

  if (!job) {
    notFound();
  }

  return (
    <main className="prototype-page">
      <section className="prototype-header-card">
        <div>
          <div className="prototype-title">{job.title} - 上传简历</div>
          <p className="prototype-subtitle">
            支持 PDF / Word / 图片上传。图片会保留 OCR 处理状态，文本类文件会自动进入 AI 评估。
          </p>
        </div>
        <div className="prototype-header-actions">
          <span className="status-pill pill-open">{job._count.resumes} 份已入库</span>
          <Link href={`/jobs/${job.id}`} className="secondary-link-button">
            返回岗位详情
          </Link>
        </div>
      </section>

      <section className="upload-layout">
        <ResumeUploadForm jobId={job.id} />
        <aside className="surface-card upload-help-card">
          <div className="surface-card-header">
            <div className="surface-card-title">自动处理流程</div>
          </div>
          <div className="upload-help-body">
            <div className="upload-help-item">
              <span className="upload-help-icon">PDF</span>
              <div>
                <div className="upload-help-title">PDF / Word</div>
                <div className="upload-help-text">直接抽取文字并生成匹配度、AI 总结、题库建议。</div>
              </div>
            </div>
            <div className="upload-help-item">
              <span className="upload-help-icon">IMG</span>
              <div>
                <div className="upload-help-title">图片简历</div>
                <div className="upload-help-text">先进入 OCR 队列，状态会在岗位详情页和文件列表里持续展示。</div>
              </div>
            </div>
            <div className="upload-help-item">
              <span className="upload-help-icon">AI</span>
              <div>
                <div className="upload-help-title">生成后动作</div>
                <div className="upload-help-text">结构化题库、候选人详情、后续 AI 面试入口会自动可用。</div>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
