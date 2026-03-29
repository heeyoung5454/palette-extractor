import { DevToolsPage } from "@/components/DevToolsPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개발 도구 — Palette Extractor",
  description: "Tailwind, CSS 변수, SCSS 맵으로 색상 코드를 내보냅니다.",
};

export default function Page() {
  return <DevToolsPage />;
}
