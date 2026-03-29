"use client";

import { ImagePreview } from "@/components/ImagePreview";
import { UploadZone } from "@/components/UploadZone";
import type { ExtractedSwatch } from "@/hooks/useColorExtract";
import { useColorExtract } from "@/hooks/useColorExtract";
import { pickAccentHex } from "@/utils/color";

/**
 * 브랜드 역할(Primary / Secondary / Accent)과 대략적인 비율 표시
 */
export function BrandPage() {
  const { previewUrl, colors, loading, error, extractFromFile, clear } = useColorExtract({
    colorCount: 8,
  });

  const primary = colors[0];
  const secondary = colors[1];
  const accentHex =
    colors.length > 2
      ? pickAccentHex(colors.slice(2).map((c) => c.hex)) ?? colors[2]?.hex
      : undefined;

  const accent = colors.find((c) => c.hex === accentHex);

  /** proportion이 없을 때 보여줄 기본 분배(합계 100%) */
  const fallback = [42, 28, 18];
  const pct = (i: number, sw?: (typeof colors)[0]) => {
    if (sw?.proportion != null) {
      return Math.round(sw.proportion * 1000) / 10;
    }
    return fallback[i] ?? 12;
  };

  const rows: {
    label: string;
    sw: ExtractedSwatch;
    rolePct: number;
    large: boolean;
  }[] = [];
  if (primary) {
    rows.push({ label: "Primary", sw: primary, rolePct: pct(0, primary), large: true });
  }
  if (secondary) {
    rows.push({ label: "Secondary", sw: secondary, rolePct: pct(1, secondary), large: false });
  }
  if (accent) {
    rows.push({ label: "Accent", sw: accent, rolePct: pct(2, accent), large: false });
  }

  return (
    <div className="mx-auto max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">브랜드 분석</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          추출 색을 역할별로 나누고, 샘플링 비율(대략치)을 막대로 보여 줍니다. Primary는 시각적으로 가장 강조됩니다.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <UploadZone onFile={(f) => void extractFromFile(f)} disabled={loading} />
          {previewUrl && (
            <div className="space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">원본</span>
                <button
                  type="button"
                  onClick={clear}
                  className="text-sm text-zinc-500 underline-offset-2 hover:underline"
                >
                  초기화
                </button>
              </div>
              <ImagePreview src={previewUrl} alt="브랜드 분석용 이미지" />
            </div>
          )}
        </div>

        <div className="space-y-6">
          {loading && <p className="text-sm text-zinc-600 dark:text-zinc-400">분석 중…</p>}
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
              {error}
            </p>
          )}

          {!loading && rows.length > 0 && (
            <ul className="space-y-6">
              {rows.map(({ label, sw, rolePct, large }) => (
                <li key={label}>
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">{label}</span>
                    <span className="font-mono text-sm text-zinc-600 dark:text-zinc-400">{sw.hex}</span>
                  </div>
                  <div
                    className={[
                      "overflow-hidden rounded-2xl border shadow-sm transition",
                      large
                        ? "border-sky-400 ring-2 ring-sky-400/40 dark:border-sky-500"
                        : "border-zinc-200 dark:border-zinc-700",
                    ].join(" ")}
                  >
                    <div
                      className={large ? "h-36 sm:h-44" : "h-24 sm:h-28"}
                      style={{ backgroundColor: sw.hex }}
                    />
                    <div className="flex items-center justify-between bg-white px-4 py-3 dark:bg-zinc-950">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">대략 분포</span>
                      <span className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                        {rolePct}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-2 bg-gradient-to-r from-sky-500 to-violet-600 transition-[width]"
                        style={{ width: `${Math.min(100, rolePct)}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!loading && !error && previewUrl && colors.length === 0 && (
            <p className="text-sm text-zinc-500">이미지를 업로드하면 역할별 색이 표시됩니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}
