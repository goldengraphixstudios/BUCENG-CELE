"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Tag from "@/components/Tag";
import { formatDate, parseDateInput } from "@/lib/format";
import type { Topic } from "@/lib/library";

interface HomeClientProps {
  topics: Topic[];
}

function topicMatchesQuery(topic: Topic, query: string) {
  const q = query.toLowerCase();
  if (topic.topicTitle.toLowerCase().includes(q)) return true;
  if (topic.field.toLowerCase().includes(q)) return true;
  for (const question of topic.questions) {
    if (question.questionText.toLowerCase().includes(q)) return true;
    if (question.solutionText.toLowerCase().includes(q)) return true;
    if (
      question.solutionSteps.some((step) => step.toLowerCase().includes(q))
    ) {
      return true;
    }
  }
  return false;
}

export default function HomeClient({ topics }: HomeClientProps) {
  const [query, setQuery] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const fields = useMemo(() => {
    const set = new Set(topics.map((topic) => topic.field));
    return ["all", ...Array.from(set)];
  }, [topics]);

  const filteredTopics = useMemo(() => {
    let next = [...topics];

    if (fieldFilter !== "all") {
      next = next.filter((topic) => topic.field === fieldFilter);
    }

    const parsedDate = parseDateInput(dateFilter);
    if (parsedDate) {
      next = next.filter((topic) => topic.date === parsedDate);
    }

    if (query.trim()) {
      next = next.filter((topic) => topicMatchesQuery(topic, query.trim()));
    }

    next.sort((a, b) =>
      sortOrder === "newest"
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date),
    );

    return next;
  }, [topics, fieldFilter, dateFilter, query, sortOrder]);

  const matchingQuestions = useMemo(() => {
    if (!query.trim()) {
      return filteredTopics.reduce(
        (total, topic) => total + topic.questions.length,
        0,
      );
    }

    const q = query.trim().toLowerCase();
    return filteredTopics.reduce((total, topic) => {
      const count = topic.questions.filter((question) => {
        return (
          question.questionText.toLowerCase().includes(q) ||
          question.solutionText.toLowerCase().includes(q) ||
          question.solutionSteps.some((step) => step.toLowerCase().includes(q))
        );
      }).length;
      return total + count;
    }, 0);
  }, [filteredTopics, query]);

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_30px_80px_rgba(17,16,19,0.12)] sm:p-8">
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[var(--text-muted)]">
              Civil Engineering Review
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
              Seamless board exam prep built on real problem sets.
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[var(--text-muted)]">
              Browse topics, search across question statements and solutions, and
              keep your review momentum without interruptions.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Global search
              <input
                data-testid="global-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search topics, questions, or solutions"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Field
              <select
                data-testid="field-filter"
                value={fieldFilter}
                onChange={(event) => setFieldFilter(event.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              >
                {fields.map((field) => (
                  <option key={field} value={field}>
                    {field === "all" ? "All fields" : field}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Date (dd/mm/yyyy)
              <input
                data-testid="date-filter"
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                placeholder="dd/mm/yyyy"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              />
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Date
              <select
                data-testid="date-sort"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <Tag>{filteredTopics.length} topics</Tag>
            <Tag>{matchingQuestions} questions</Tag>
          </div>
        </div>
      </section>

      {filteredTopics.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          No topics match the current search or filters.
        </div>
      ) : (
        <section className="grid gap-6 sm:grid-cols-2">
          {filteredTopics.map((topic) => (
            <Link
              key={topic.topicId}
              href={`/topic/${topic.topicId}`}
              className="group rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[0_25px_70px_rgba(90,31,43,0.15)]"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">
                    {topic.field}
                  </p>
                  <h2 className="font-display mt-3 text-2xl font-semibold text-[var(--text)]">
                    {topic.topicTitle}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    {topic.questions.length} questions
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <Tag>{formatDate(topic.date)}</Tag>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                    Enter Review →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
