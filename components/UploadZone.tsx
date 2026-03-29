"use client";

import { useCallback, useState } from "react";

interface UploadZoneProps {
  /** 파일이 선택되면 호출 */
  onFile: (file: File) => void;
  /** 비활성 (처리 중 등) */
  disabled?: boolean;
  /** 접근성/표시용 라벨 */
  label?: string;
}

/**
 * 드래그 앤 드롭 + 클릭으로 이미지 파일을 선택하는 영역
 */
export function UploadZone({
  onFile,
  disabled,
  label = "이미지를 여기에 놓거나 클릭하여 업로드",
}: UploadZoneProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    (list: FileList | null) => {
      if (!list?.length || disabled) return;
      const f = list[0];
      if (!f.type.startsWith("image/")) return;
      onFile(f);
    },
    [disabled, onFile],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          document.getElementById("palette-file-input")?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={[
        "relative rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all",
        dragOver
          ? "border-sky-500 bg-sky-500/5"
          : "border-zinc-300 bg-zinc-50/80 dark:border-zinc-600 dark:bg-zinc-900/40",
        disabled ? "pointer-events-none opacity-50" : "cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-500",
      ].join(" ")}
      onClick={() => !disabled && document.getElementById("palette-file-input")?.click()}
    >
      <input
        id="palette-file-input"
        type="file"
        accept="image/*"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="pointer-events-none mx-auto flex max-w-sm flex-col items-center gap-2">
        <span className="rounded-full bg-zinc-200/80 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          PNG · JPG · WebP · GIF
        </span>
        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{label}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">클라이언트에서만 처리되며 서버로 전송되지 않습니다.</p>
      </div>
    </div>
  );
}
