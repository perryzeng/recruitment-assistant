import Link from "next/link";
import { db } from "../../../lib/db";
import { JobList } from "../../../components/jobs/job-list";
import { buildJobSearchWhere } from "../../../lib/jobs/build-job-search-where";

export default async function JobsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const query = (await searchParams)?.q?.trim() ?? "";
  const jobs = await db.job.findMany({
    where: buildJobSearchWhere(query),
    orderBy: { createdAt: "desc" },
    include: {
      department: true,
      _count: {
        select: {
          resumes: true,
        },
      },
    },
  });

  return (
    <main className="prototype-page">
      <section className="prototype-header-card">
        <div>
          <div className="prototype-title">岗位管理</div>
          <p className="prototype-subtitle">
            统一查看在招岗位、简历数量和当前招聘状态，入口结构与脑暴原型保持一致。
          </p>
          {query ? <div className="neutral-tag">搜索：{query}</div> : null}
        </div>
        <div className="prototype-header-actions">
          <span className="neutral-tag">共 {jobs.length} 个岗位</span>
          <Link href="/jobs/new" className="topbar-btn">
            新建岗位
          </Link>
        </div>
      </section>
      <JobList jobs={jobs} />
    </main>
  );
}
