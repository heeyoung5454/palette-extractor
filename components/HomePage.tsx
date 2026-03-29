"use client";

import { ColorPalette } from "@/components/ColorPalette";
import { ImagePreview } from "@/components/ImagePreview";
import { UploadZone } from "@/components/UploadZone";
import { useColorExtract } from "@/hooks/useColorExtract";

/**
 * 홈(/) — 이미지 업로드, 지배색 추출, 그리드·Tailwind 스니펫
 */
export function HomePage() {
  const { previewUrl, colors, loading, error, extractFromFile, clear } = useColorExtract({
    colorCount: 8,
  });

  return (
    <div className="mx-auto max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">팔레트 추출</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          이미지를 올리면 Canvas에서 축소 샘플링한 뒤 지배적인 5–8색을 추출합니다. HEX 복사와 Tailwind 임의 값 예시를 바로 쓸 수 있습니다.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <UploadZone onFile={(f) => void extractFromFile(f)} disabled={loading} />
          {previewUrl && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">미리보기</span>
                <button
                  type="button"
                  onClick={clear}
                  className="text-sm text-zinc-500 underline-offset-2 hover:text-zinc-800 hover:underline dark:hover:text-zinc-200"
                >
                  초기화
                </button>
              </div>
              <ImagePreview src={previewUrl} alt="업로드된 이미지" />
            </div>
          )}
        </div>

        <div>
          {loading && (
            <p className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-600 dark:bg-zinc-900/40 dark:text-zinc-400">
              색을 추출하는 중…
            </p>
          )}
          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          )}
          {!loading && colors.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">추출된 색상</h2>
              <ColorPalette colors={colors} showRgb showTailwindSnippet />
            </div>
          )}
          {!loading && !error && previewUrl && colors.length === 0 && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">색 데이터가 없습니다. 다른 이미지를 시도해 보세요.</p>
          )}
        </div>
      </div>
    </div>
  );
}
