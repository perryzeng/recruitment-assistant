type ResumeScoreCardProps = {
  candidateName: string;
  matchScore: number | null;
  status: string;
};

export function ResumeScoreCard({
  candidateName,
  matchScore,
  status,
}: ResumeScoreCardProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold">{candidateName}</h1>
      <p className="mt-2 text-sm text-slate-600">当前状态：{status}</p>
      <p className="mt-4 text-3xl font-semibold text-slate-900">
        {matchScore ?? "待评估"}
      </p>
      <p className="mt-1 text-sm text-slate-500">岗位匹配度</p>
    </section>
  );
}
