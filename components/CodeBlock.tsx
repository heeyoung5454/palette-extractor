"use client";

import { useCallback, useState } from "react";

interface CodeBlockProps {
  title: string;
  code: string;
  /** 표시 언어 (하이라이트 없이 라벨용) */
  language?: string;
}

/**
 * 개발 도구용 코드 스니펫 + 복사 버튼
 */
export function CodeBlock({ title, code, language = "text" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }, [code]);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900/60">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-white/80 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950/80">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-100">{title}</p>
          <p className="text-[10px] uppercase tracking-wide text-zinc-400">{language}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {copied ? "복사됨" : "복사"}
        </button>
      </div>
      <pre className="max-h-64 overflow-auto p-3 text-xs leading-relaxed text-zinc-800 dark:text-zinc-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
