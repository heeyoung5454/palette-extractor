import { BrandPage } from "@/components/BrandPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "브랜드 분석 — Palette Extractor",
  description: "Primary / Secondary / Accent 역할과 대략적인 색 분포를 확인합니다.",
};

export default function Page() {
  return <BrandPage />;
}
