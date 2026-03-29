"use client";

import { useCallback, useState } from "react";

interface TailwindCodeProps {
  hex: string;
  className?: string;
}

/**
 * Tailwind 임의 값 클래스 예시 (bg-[#hex]) — 복사 가능
 */
export function TailwindCode({ hex, className = "" }: TailwindCodeProps) {
  const snippet = `bg-[${hex}]`;
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }, [snippet]);

  return (
    <button
      type="button"
      onClick={copy}
      className={`flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left font-mono text-xs text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 ${className}`}
    >
      <code className="truncate">{snippet}</code>
      <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-sky-600 dark:text-sky-400">
        {copied ? "OK" : "복사"}
      </span>
    </button>
  );
}
