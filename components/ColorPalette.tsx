"use client";

import type { ExtractedSwatch } from "@/hooks/useColorExtract";
import { ColorCard } from "./ColorCard";
import { TailwindCode } from "./TailwindCode";

interface ColorPaletteProps {
  colors: ExtractedSwatch[];
  /** HEX 외 RGB 표시 */
  showRgb?: boolean;
  /** 각 색마다 Tailwind 예시 줄 표시 */
  showTailwindSnippet?: boolean;
  /** 특정 HEX를 강조 (브랜드 primary 등) */
  emphasizeHex?: string;
}

/**
 * 추출 색상들을 반응형 그리드로 나열
 */
export function ColorPalette({
  colors,
  showRgb = true,
  showTailwindSnippet = true,
  emphasizeHex,
}: ColorPaletteProps) {
  if (!colors.length) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {colors.map((c) => (
        <div key={c.hex} className="flex flex-col gap-2">
          <ColorCard hex={c.hex} rgb={showRgb ? c.rgb : undefined} emphasize={emphasizeHex === c.hex} />
          {showTailwindSnippet && <TailwindCode hex={c.hex} />}
        </div>
      ))}
    </div>
  );
}
