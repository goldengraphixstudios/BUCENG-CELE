import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import QuestionPageClient from "@/components/QuestionPageClient";
import { getLibraryData, getQuestionById } from "@/lib/library";

interface QuestionPageProps {
  params: Promise<{ topicId: string; questionId: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const data = getLibraryData();
  return data.topics.flatMap((topic) =>
    topic.questions.map((question) => ({
      topicId: topic.topicId,
      questionId: question.questionId,
    })),
  );
}

export async function generateMetadata({
  params,
}: QuestionPageProps): Promise<Metadata> {
  const { topicId, questionId } = await params;
  const result = getQuestionById(topicId, questionId);
  if (!result) {
    return { title: "Question not found" };
  }
  const label = result.question.questionText.split("\n")[0] ?? "Question";
  return {
    title: label,
    description: `${result.topic.topicTitle} review question with full solution steps.`,
  };
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const { topicId, questionId } = await params;
  const result = getQuestionById(topicId, questionId);

  if (!result) {
    notFound();
  }

  const questionLabel =
    result.question.questionText.match(/Situation\s+\d+/i)?.[0] ?? "Question";

  return (
    <div className="space-y-8">
      <Breadcrumbs
        topicTitle={result.topic.topicTitle}
        topicId={result.topic.topicId}
        questionLabel={questionLabel}
      />

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_30px_80px_rgba(17,16,19,0.12)] sm:p-8">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-3xl font-semibold text-[var(--text)] sm:text-4xl">
            {questionLabel}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {result.topic.topicTitle}
          </p>
          <Link
            href={`/topic/${result.topic.topicId}`}
            className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)] hover:text-[var(--text)]"
          >
            Back to Topic →
          </Link>
        </div>
      </section>

      <QuestionPageClient
        question={result.question}
        topicId={result.topic.topicId}
      />
    </div>
  );
}
