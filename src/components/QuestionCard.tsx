/* eslint-disable @next/next/no-img-element */
"use client";

import React, { forwardRef, useMemo, useState } from "react";
import Link from "next/link";
import Collapsible from "@/components/Collapsible";
import LatexText from "@/components/LatexText";
import type { Question } from "@/lib/library";

interface QuestionCardProps {
  question: Question;
  topicId: string;
  isOpen: boolean;
  onToggle: (questionId: string) => void;
  linkTo?: string | null;
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const withBasePath = (path: string) => {
  if (!basePath) return path;
  if (path.startsWith("/")) {
    return `${basePath}${path}`;
  }
  return path;
};

const QuestionCard = forwardRef<HTMLDivElement, QuestionCardProps>(
  ({ question, topicId, isOpen, onToggle, linkTo }, ref) => {
    const lines = useMemo(
      () => question.questionText.split("\n").filter(Boolean),
      [question.questionText],
    );

    const situationLine = lines.find((line) =>
      /^Situation\s+\d+/i.test(line),
    );
    const situationMatch = situationLine?.match(/Situation\s+(\d+)/i);
    const situationLabel = situationMatch
      ? `Situation ${situationMatch[1]}`
      : "Question";

    const sections = useMemo(() => {
      const output: { label: string; items: string[] }[] = [];
      let current: { label: string; items: string[] } | null = null;

      const pushCurrent = () => {
        if (current && current.items.length > 0) {
          output.push(current);
        }
        current = null;
      };

      lines.forEach((line) => {
        if (/^Situation\s+\d+/i.test(line)) return;

        if (line.endsWith(":") && !line.startsWith("-")) {
          pushCurrent();
          current = { label: line.replace(":", ""), items: [] };
          return;
        }

        if (line.startsWith("-")) {
          if (!current) {
            current = { label: "Details", items: [] };
          }
          current.items.push(line.replace(/^-\s*/, ""));
          return;
        }

        if (!current) {
          current = { label: "Details", items: [] };
        }
        current.items.push(line);
      });

      pushCurrent();
      return output;
    }, [lines]);

    const steps = useMemo(() => {
      const textSteps = question.solutionText
        ? question.solutionText.split("\n").filter(Boolean)
        : [];
      return [...textSteps, ...question.solutionSteps].filter(Boolean);
    }, [question.solutionText, question.solutionSteps]);

    const [expandedImages, setExpandedImages] = useState<
      Record<number, boolean>
    >({});

    const toggleImage = (index: number) => {
      setExpandedImages((prev) => ({
        ...prev,
        [index]: !prev[index],
      }));
    };

    const resolvedLink =
      linkTo === undefined
        ? `/topic/${topicId}/question/${question.questionId}`
        : linkTo;

    return (
      <div
        ref={ref}
        data-testid={`question-${question.questionId}`}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_20px_60px_rgba(17,16,19,0.08)]"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div className="space-y-3">
            {question.media.length > 0 ? (
              question.media.map((src, index) => {
                const expanded = expandedImages[index];
                const mediaSrc = withBasePath(src);
                return (
                  <div key={`${question.questionId}-media-${index}`}>
                    <figure
                      className={`overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] transition-all ${
                        expanded
                          ? "max-h-[560px]"
                          : "max-h-[260px]"
                      }`}
                    >
                      <img
                        src={mediaSrc}
                        alt={`Question diagram ${index + 1}`}
                        className="h-auto w-full object-contain"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.opacity = "0.4";
                          event.currentTarget.alt = "Missing question diagram";
                        }}
                      />
                    </figure>
                    <div className="mt-2 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      <button
                        type="button"
                        onClick={() => toggleImage(index)}
                        className="hover:text-[var(--text)]"
                      >
                        {expanded ? "Collapse image" : "Expand image"}
                      </button>
                      <a
                        href={mediaSrc}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[var(--text)]"
                      >
                        Open full →
                      </a>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-6 text-center text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
                No diagram
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">
                {situationLabel}
              </p>
              {situationLine ? (
                resolvedLink ? (
                  <Link
                    data-testid={`question-link-${question.questionId}`}
                    href={resolvedLink}
                    className="mt-2 block font-display text-lg font-semibold leading-snug text-[var(--text)] hover:text-[var(--accent)]"
                  >
                    <LatexText text={situationLine} />
                  </Link>
                ) : (
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[var(--text)]">
                    <LatexText text={situationLine} />
                  </h3>
                )
              ) : null}
            </div>

            <div className="space-y-5">
              {sections.map((section, index) => (
                <div key={`${question.questionId}-section-${index}`}>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--text-muted)]">
                    {section.label}
                  </p>
                  <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text)]">
                    {section.items.map((item, itemIndex) => (
                      <li key={`${question.questionId}-item-${index}-${itemIndex}`}>
                        <LatexText text={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() => onToggle(question.questionId)}
                className="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)] transition hover:border-[var(--accent)]"
                aria-expanded={isOpen}
              >
                <span>{isOpen ? "Hide solution" : "Show solution"}</span>
                <span className="text-[var(--text-muted)]">
                  {isOpen ? "–" : "+"}
                </span>
              </button>

              <Collapsible open={isOpen}>
                <div className="mt-4 space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/60 p-4 text-sm text-[var(--text)]">
                  {steps.length > 0 ? (
                    steps.map((step, index) => (
                      <div
                        key={`${question.questionId}-step-${index}`}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                      >
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                          Step {index + 1}
                        </p>
                        <div className="mt-2 leading-relaxed">
                          <LatexText text={step} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">
                      Solution pending in this dataset.
                    </p>
                  )}
                </div>
              </Collapsible>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

QuestionCard.displayName = "QuestionCard";

export default QuestionCard;
