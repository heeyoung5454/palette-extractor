"use client";

interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * 업로드된 이미지 미리보기 (blob/object URL용 — Next/Image 제약 회피)
 */
export function ImagePreview({ src, alt, className = "" }: ImagePreviewProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 ${className}`}
    >
      <div className="relative flex aspect-video w-full items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
      </div>
    </div>
  );
}
