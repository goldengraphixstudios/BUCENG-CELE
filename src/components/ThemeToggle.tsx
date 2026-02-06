"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "bu-theme";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      const next = stored ? stored === "dark" : prefersDark;
      setIsDark(next);
    } catch {
      setIsDark(false);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // ignore storage failures
    }
  }, [isDark, ready]);

  return (
    <button
      type="button"
      className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
      onClick={() => setIsDark((prev) => !prev)}
      aria-pressed={isDark}
      aria-label="Toggle dark mode"
    >
      <span
        className={`inline-flex h-2 w-2 rounded-full transition ${
          isDark
            ? "bg-[var(--accent-2)] shadow-[0_0_8px_rgba(217,180,108,0.6)]"
            : "bg-[var(--accent)] shadow-[0_0_8px_rgba(90,31,43,0.4)]"
        }`}
      />
      {isDark ? "Night" : "Day"}
    </button>
  );
}
