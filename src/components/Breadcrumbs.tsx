import Link from "next/link";

interface BreadcrumbsProps {
  topicTitle?: string;
  topicId?: string;
  questionLabel?: string;
}

export default function Breadcrumbs({
  topicTitle,
  topicId,
  questionLabel,
}: BreadcrumbsProps) {
  return (
    <nav className="text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="hover:text-[var(--text)]">
            Home
          </Link>
        </li>
        {topicTitle ? (
          <>
            <li className="text-[var(--text-muted)]">/</li>
            <li>
              {topicId ? (
                <Link
                  href={`/topic/${topicId}`}
                  className="hover:text-[var(--text)]"
                >
                  {topicTitle}
                </Link>
              ) : (
                <span className="text-[var(--text)]">{topicTitle}</span>
              )}
            </li>
          </>
        ) : null}
        {questionLabel ? (
          <>
            <li className="text-[var(--text-muted)]">/</li>
            <li className="text-[var(--text)]">{questionLabel}</li>
          </>
        ) : null}
      </ol>
    </nav>
  );
}
