type InterviewQuestionListProps = {
  questions: string[];
};

export function InterviewQuestionList({
  questions,
}: InterviewQuestionListProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">建议面试问题</h2>
      {questions.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">暂无面试问题</p>
      ) : (
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-slate-700">
          {questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      )}
    </section>
  );
}
