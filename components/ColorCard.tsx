"use client";

import { useCallback, useState } from "react";

export interface ColorCardProps {
  hex: string;
  /** 표시할 RGB (선택) */
  rgb?: { r: number; g: number; b: number };
  className?: string;
  /** 카드 강조 (예: Primary) */
  emphasize?: boolean;
}

/**
 * 단일 색상 카드 — HEX 표시, 클릭 시 복사, 짧은 피드백
 */
export function ColorCard({ hex, rgb, className = "", emphasize }: ColorCardProps) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [hex]);

  return (
    <button
      type="button"
      onClick={copy}
      className={[
        "group flex w-full flex-col overflow-hidden rounded-xl border text-left shadow-sm transition hover:shadow-md",
        emphasize
          ? "border-sky-400 ring-2 ring-sky-400/30 dark:border-sky-500"
          : "border-zinc-200 dark:border-zinc-700",
        className,
      ].join(" ")}
    >
      <div
        className="h-20 w-full sm:h-24"
        style={{ backgroundColor: hex }}
        aria-hidden
      />
      <div className="space-y-0.5 bg-white px-3 py-2.5 dark:bg-zinc-950">
        <p className="font-mono text-sm font-semibold tracking-wide text-zinc-900 dark:text-zinc-50">{hex}</p>
        {rgb && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            RGB {rgb.r}, {rgb.g}, {rgb.b}
          </p>
        )}
        <p
          className={`text-xs font-medium text-sky-600 transition dark:text-sky-400 ${
            copied ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {copied ? "복사됨!" : "클릭하여 HEX 복사"}
        </p>
      </div>
    </button>
  );
}
