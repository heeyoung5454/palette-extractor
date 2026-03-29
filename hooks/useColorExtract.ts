"use client";

import { getPalette, getPaletteSync } from "colorthief";
import type { Color } from "colorthief";
import { useCallback, useRef, useState } from "react";

/** 추출된 한 색상 (UI에서 공통 사용) */
export interface ExtractedSwatch {
  hex: string;
  rgb: { r: number; g: number; b: number };
  /** colorthief가 제공하는 비율 (0–1), 없으면 undefined */
  proportion?: number;
}

export interface UseColorExtractOptions {
  /** 팔레트 색 개수 (5–8 권장) */
  colorCount?: number;
  /** 긴 변 기준 최대 픽셀 — 큰 이미지는 Canvas에 줄여서 메인 스레드 부담 완화 */
  maxDimension?: number;
}

const DEFAULT_MAX = 200;

/**
 * 이미지 파일에서 지배적인 색을 추출하는 훅
 * - Canvas에 리사이즈 후 colorthief `getPalette` (worker 옵션으로 가능한 경우 부하 분산)
 * - 로직과 UI 분리를 위해 상태/함수만 제공
 */
export function useColorExtract(options: UseColorExtractOptions = {}) {
  const { colorCount = 8, maxDimension = DEFAULT_MAX } = options;
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [colors, setColors] = useState<ExtractedSwatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const revokePreview = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  const mapPalette = useCallback((palette: Color[] | null): ExtractedSwatch[] => {
    if (!palette?.length) return [];
    return palette.map((c) => {
      const rgb = c.rgb();
      return {
        hex: c.hex().toUpperCase(),
        rgb: { r: rgb.r, g: rgb.g, b: rgb.b },
        proportion: c.proportion,
      };
    });
  }, []);

  /**
   * 이미지를 Canvas에 그린 뒤 비동기로 팔레트 추출
   * requestAnimationFrame으로 한 프레임 양보 후 처리해 첫 페인트를 막지 않도록 함
   */
  const extractFromFile = useCallback(
    async (imageFile: File) => {
      setError(null);
      setLoading(true);
      revokePreview();

      const url = URL.createObjectURL(imageFile);
      objectUrlRef.current = url;
      setFile(imageFile);
      setPreviewUrl(url);

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";

        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("이미지를 불러올 수 없습니다."));
          img.src = url;
        });

        const { width: w, height: h } = img;
        let dw = w;
        let dh = h;
        // 긴 변을 maxDimension 이하로 줄여 픽셀 수를 제한 (양자화 비용 절감)
        const scale = Math.min(1, maxDimension / Math.max(w, h));
        dw = Math.round(w * scale);
        dh = Math.round(h * scale);

        const canvas = document.createElement("canvas");
        canvas.width = dw;
        canvas.height = dh;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          throw new Error("Canvas를 사용할 수 없습니다.");
        }
        ctx.drawImage(img, 0, 0, dw, dh);

        const opts = {
          colorCount: Math.min(20, Math.max(2, colorCount)),
        } as const;

        let palette: Color[] | null = null;
        try {
          // 가능하면 Web Worker로 양자화 부하를 분산
          palette = await getPalette(canvas, { ...opts, worker: true });
        } catch {
          /* Worker 미지원/실패 시 동기 API로 폴백 */
        }
        if (!palette?.length) {
          palette = getPaletteSync(canvas, opts);
        }

        setColors(mapPalette(palette));
      } catch (e) {
        const message = e instanceof Error ? e.message : "색 추출에 실패했습니다.";
        setError(message);
        setColors([]);
      } finally {
        setLoading(false);
      }
    },
    [colorCount, mapPalette, maxDimension, revokePreview],
  );

  const clear = useCallback(() => {
    revokePreview();
    setFile(null);
    setPreviewUrl(null);
    setColors([]);
    setError(null);
  }, [revokePreview]);

  return {
    file,
    previewUrl,
    colors,
    loading,
    error,
    extractFromFile,
    clear,
  };
}
