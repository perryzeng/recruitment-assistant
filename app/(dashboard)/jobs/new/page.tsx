import { redirect } from "next/navigation";
import { auth } from "../../../../auth";
import { canManageJobs } from "../../../../lib/access/roles";
import { db } from "../../../../lib/db";
import { JobForm } from "../../../../components/jobs/job-form";

export default async function NewJobPage() {
  const session = await auth();

  if (!session?.user || !canManageJobs(session.user.role)) {
    redirect("/jobs");
  }

  const departments = await db.department.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <main className="prototype-page">
      <section className="prototype-header-card">
        <div>
          <div className="prototype-title">创建岗位</div>
          <p className="prototype-subtitle">
            发布新的招聘需求，提交后会直接出现在岗位工作台和侧边导航的主流程里。
          </p>
        </div>
      </section>
      <JobForm departments={departments} />
    </main>
  );
}
