"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Breadcrumbs from "@/components/Breadcrumbs";
import QuestionCard from "@/components/QuestionCard";
import Tag from "@/components/Tag";
import { formatDate, parseDateInput } from "@/lib/format";
import type { Topic } from "@/lib/library";

interface TopicClientProps {
  topic: Topic;
}

export default function TopicClient({ topic }: TopicClientProps) {
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleAllRef = useRef<HTMLButtonElement>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const filteredQuestions = useMemo(() => {
    let next = [...topic.questions];

    const parsedDate = parseDateInput(dateFilter);
    if (parsedDate) {
      next = next.filter(
        (question) => (question.date ?? topic.date) === parsedDate,
      );
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      next = next.filter((question) => {
        return (
          question.questionText.toLowerCase().includes(q) ||
          question.solutionText.toLowerCase().includes(q) ||
          question.solutionSteps.some((step) => step.toLowerCase().includes(q))
        );
      });
    }

    next.sort((a, b) => {
      const aDate = a.date ?? topic.date;
      const bDate = b.date ?? topic.date;
      return sortOrder === "newest"
        ? bDate.localeCompare(aDate)
        : aDate.localeCompare(bDate);
    });

    return next;
  }, [topic.questions, topic.date, dateFilter, query, sortOrder]);

  const allOpen =
    filteredQuestions.length > 0 &&
    filteredQuestions.every((question) => openIds.has(question.questionId));

  const preserveScroll = (action: () => void) => {
    const node = toggleAllRef.current ?? containerRef.current;
    if (!node) {
      action();
      return;
    }
    const prevTop = node.getBoundingClientRect().top;
    flushSync(action);
    const nextTop = node.getBoundingClientRect().top;
    const delta = nextTop - prevTop;
    if (Math.abs(delta) > 1) {
      window.scrollBy({ top: delta, left: 0 });
    }
  };

  const toggleAll = () => {
    preserveScroll(() => {
      if (allOpen) {
        const next = new Set(openIds);
        filteredQuestions.forEach((question) => next.delete(question.questionId));
        setOpenIds(next);
      } else {
        const next = new Set(openIds);
        filteredQuestions.forEach((question) => next.add(question.questionId));
        setOpenIds(next);
      }
    });
  };

  const toggleOne = (questionId: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  return (
    <div ref={containerRef} className="space-y-8">
      <Breadcrumbs topicTitle={topic.topicTitle} topicId={topic.topicId} />

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_30px_80px_rgba(17,16,19,0.12)] sm:p-8">
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[var(--text-muted)]">
              {topic.field}
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
              {topic.topicTitle}
            </h1>
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {topic.questions.length} questions · Updated {formatDate(topic.date)}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.4fr_0.7fr_0.7fr]">
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Search within topic
              <input
                data-testid="topic-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions or solutions"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Date (dd/mm/yyyy)
              <input
                data-testid="topic-date-filter"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                placeholder="dd/mm/yyyy"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              />
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Date sort
              <select
                data-testid="topic-date-sort"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </label>
            <div className="flex items-end justify-between gap-3 md:col-span-3">
              <div className="flex flex-wrap gap-3">
                <Tag>{filteredQuestions.length} visible</Tag>
                <Tag>{openIds.size} open</Tag>
              </div>
              <button
                data-testid="toggle-all"
                type="button"
                onClick={toggleAll}
                ref={toggleAllRef}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text)] transition hover:border-[var(--accent)]"
              >
                {allOpen ? "Hide All Solutions" : "Show All Solutions"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          No questions match your search.
        </div>
      ) : (
        <section className="space-y-6">
          {filteredQuestions.map((question) => (
          <QuestionCard
            key={question.questionId}
            topicId={topic.topicId}
              ref={(node) => {
                if (node) {
                  cardRefs.current.set(question.questionId, node);
                }
              }}
              question={question}
              isOpen={openIds.has(question.questionId)}
              onToggle={(id) => {
                const node = cardRefs.current.get(id);
                const prevTop = node?.getBoundingClientRect().top ?? 0;
                flushSync(() => toggleOne(id));
                const nextTop = node?.getBoundingClientRect().top ?? 0;
                const delta = nextTop - prevTop;
                if (Math.abs(delta) > 1) {
                  window.scrollBy({ top: delta, left: 0 });
                }
              }}
            />
          ))}
        </section>
      )}
    </div>
  );
}
