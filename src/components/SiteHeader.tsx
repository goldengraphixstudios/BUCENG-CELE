import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function SiteHeader() {
  return (
    <header className="border-b border-[var(--border)] bg-[color:var(--surface)]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col">
          <Link
            href="/"
            className="font-display text-lg font-semibold tracking-wide text-[var(--text)]"
          >
            Bicol University
          </Link>
          <span className="text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">
            Civil Engineering Library & Review
          </span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
