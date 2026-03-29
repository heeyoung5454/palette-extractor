import { PaletteGeneratorPage } from "@/components/PaletteGeneratorPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "팔레트 생성기 — Palette Extractor",
  description: "추출 색으로 역할별 기준색을 밝기·채도 추천 후 조정하고, 100–900 음영·CSS·JSON을 내보냅니다.",
};

export default function Page() {
  return <PaletteGeneratorPage />;
}
