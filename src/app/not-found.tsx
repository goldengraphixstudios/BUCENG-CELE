import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[0_30px_80px_rgba(17,16,19,0.12)]">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">
        Page Not Found
      </p>
      <h1 className="mt-4 text-3xl font-semibold text-[var(--text)]">
        We could not locate that topic.
      </h1>
      <p className="mt-3 text-sm text-[var(--text-muted)]">
        Head back to the topic library and continue your review.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-full border border-[var(--border)] px-5 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        Back to Home
      </Link>
    </div>
  );
}
