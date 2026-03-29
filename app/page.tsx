import { HomePage } from "@/components/HomePage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Palette Extractor — 홈",
  description: "이미지에서 지배적인 색을 추출하고 HEX·Tailwind 스니펫을 복사합니다.",
};

/** 앱 홈 — 업로드 및 팔레트 추출 */
export default function Page() {
  return <HomePage />;
}
