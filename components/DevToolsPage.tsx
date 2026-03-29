"use client";

import { CodeBlock } from "@/components/CodeBlock";
import { ColorPalette } from "@/components/ColorPalette";
import { ImagePreview } from "@/components/ImagePreview";
import { UploadZone } from "@/components/UploadZone";
import { useColorExtract } from "@/hooks/useColorExtract";

const ROLE_KEYS = ["primary", "secondary", "accent"] as const;

function roleKey(i: number): string {
  return ROLE_KEYS[i] ?? `brand-${i + 1}`;
}

/** Tailwind theme.extend.colors 예시 — 앞 3색은 primary/secondary/accent */
function buildTailwindClasses(hexes: string[]): string {
  return hexes.map((h, i) => `  ${roleKey(i)}: '${h}',`).join("\n");
}

/** :root CSS 변수 — --color-primary 형태 */
function buildCssVars(hexes: string[]): string {
  const lines = hexes.map((h, i) => `  --color-${roleKey(i)}: ${h};`);
  return [":root {", ...lines, "}"].join("\n");
}

/** SCSS 맵 — primary: #hex, … */
function buildScssMap(hexes: string[]): string {
  const inner = hexes.map((h, i) => `  ${roleKey(i)}: ${h},`).join("\n");
  return [`$colors: (`, inner, `);`].join("\n");
}

/**
 * /dev — Tailwind 맵, CSS 변수, SCSS 맵으로 내보내기
 */
export function DevToolsPage() {
  const { previewUrl, colors, loading, error, extractFromFile, clear } = useColorExtract({
    colorCount: 8,
  });

  const hexes = colors.map((c) => c.hex);

  const tailwindSnippet =
    hexes.length > 0
      ? [
          "// tailwind.config.ts theme.extend.colors 예시",
          "colors: {",
          buildTailwindClasses(hexes),
          "}",
        ].join("\n")
      : "// 색을 먼저 추출하세요.";

  const cssVars = hexes.length > 0 ? buildCssVars(hexes) : "/* 색을 먼저 추출하세요 */";
  const scssMap = hexes.length > 0 ? buildScssMap(hexes) : "// 색을 먼저 추출하세요";

  return (
    <div className="mx-auto max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">개발 도구</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          추출한 HEX를 Tailwind 확장 객체, `:root` CSS 변수, SCSS 맵 형태로 복사해 바로 프로젝트에 붙여 넣을 수 있습니다.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <UploadZone onFile={(f) => void extractFromFile(f)} disabled={loading} />
          {previewUrl && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">미리보기</span>
                <button type="button" onClick={clear} className="text-sm text-zinc-500 hover:underline">
                  초기화
                </button>
              </div>
              <ImagePreview src={previewUrl} alt="개발 도구용 이미지" />
            </div>
          )}
          {colors.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100">추출 색상</h2>
              <ColorPalette colors={colors} showRgb={false} showTailwindSnippet={false} />
            </div>
          )}
        </div>

        <div className="space-y-4">
          {loading && <p className="text-sm text-zinc-600">처리 중…</p>}
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
              {error}
            </p>
          )}
          <CodeBlock title="Tailwind theme.extend.colors" code={tailwindSnippet} language="typescript" />
          <CodeBlock title="CSS custom properties" code={cssVars} language="css" />
          <CodeBlock title="SCSS map" code={scssMap} language="scss" />
        </div>
      </div>
    </div>
  );
}
