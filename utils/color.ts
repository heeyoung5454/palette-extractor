/**
 * 색상 변환 및 팔레트(음영) 생성 유틸리티
 * Canvas/HEX/RGB 간 변환과 Tailwind 스타일 100–900 스케일을 지원합니다.
 */

/** HEX 문자열을 정규화 (#RRGGBB) */
export function normalizeHex(hex: string): string {
  const h = hex.trim().replace(/^#/, "");
  if (h.length === 3) {
    return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
  }
  if (h.length === 6) {
    return `#${h}`.toUpperCase();
  }
  return "#000000";
}

/**
 * RGB 객체 → HEX 문자열
 * @param r 0–255
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const to = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/**
 * HEX → RGB (파싱 실패 시 검정 반환)
 */
export function hexToRgb(hex: string): Rgb {
  const n = normalizeHex(hex).slice(1);
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  if ([r, g, b].some((v) => Number.isNaN(v))) {
    return { r: 0, g: 0, b: 0 };
  }
  return { r, g, b };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;

  if (ss === 0) {
    const v = Math.round(ll * 255);
    return { r: v, g: v, b: v };
  }

  const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
  const p = 2 * ll - q;
  const hk = hh / 360;

  const t = (n: number) => {
    let t = n + hk;
    if (t > 1) t -= 1;
    if (t < 0) t += 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  return {
    r: Math.round(t(1 / 3) * 255),
    g: Math.round(t(0) * 255),
    b: Math.round(t(-1 / 3) * 255),
  };
}

/**
 * 기준 색에서 Tailwind 유사 100–900 음영 맵 생성
 * 500에 기준 HEX가 오도록 명도를 보간합니다.
 */
export function generateShades(hex: string): Record<number, string> {
  const base = normalizeHex(hex);
  const rgb = hexToRgb(base);
  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);

  const steps = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
  const out: Record<number, string> = {};

  for (const step of steps) {
    if (step === 500) {
      out[500] = base;
      continue;
    }

    let nl: number;
    if (step < 500) {
      const t = (step - 100) / 400;
      nl = lerp(96, l, t);
    } else {
      const t = (step - 500) / 400;
      nl = lerp(l, 7, t);
    }

    let ns = s;
    if (step < 400) {
      ns = s * lerp(0.45, 1, (step - 100) / 300);
    }

    const { r, g, b } = hslToRgb(h, ns, nl);
    out[step] = rgbToHex(r, g, b);
  }

  return out;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** RGB 거리 (유클리드, 단순 근접 판별용) */
export function colorDistance(a: Rgb, b: Rgb): number {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

/**
 * WCAG 상대 명도 (0–1), 배경/본문 후보 정렬에 사용
 */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(normalizeHex(hex));
  const linearize = (c: number) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const R = linearize(r);
  const G = linearize(g);
  const B = linearize(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export interface SuggestedRoles {
  primary: string;
  background: string;
  text: string;
}

/**
 * 추출된 HEX 목록으로 UI 역할(Primary / 배경 / 텍스트)을 추천
 * - 배경: 가장 밝은 색
 * - 텍스트: 가장 어두운 색
 * - Primary: 나머지 중 채도가 높은 색(브랜드 포인트로 적합)
 */
export function suggestRolesFromPalette(hexes: string[]): SuggestedRoles {
  const unique = [...new Set(hexes.map((h) => normalizeHex(h)))];
  if (unique.length === 0) {
    return {
      primary: "#3B82F6",
      background: "#F8FAFC",
      text: "#0F172A",
    };
  }
  if (unique.length === 1) {
    const p = unique[0];
    return {
      primary: p,
      background: "#F8FAFC",
      text: "#0F172A",
    };
  }

  const meta = unique.map((hex) => {
    const rgb = hexToRgb(hex);
    const { s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return { hex, lum: relativeLuminance(hex), sat: s };
  });

  const byLum = [...meta].sort((a, b) => a.lum - b.lum);
  const text = byLum[0].hex;
  const background = byLum[byLum.length - 1].hex;

  const rest = meta.filter((m) => m.hex !== text && m.hex !== background);
  let primary: string;
  if (rest.length > 0) {
    primary = [...rest].sort((a, b) => b.sat - a.sat)[0].hex;
  } else {
    primary = byLum[Math.floor(byLum.length / 2)].hex;
  }

  return { primary, background, text };
}

/**
 * 음영 맵을 CSS 커스텀 프로퍼티 문자열로 (한 역할)
 */
export function formatShadesAsCssVars(prefix: string, shades: Record<number, string>): string {
  return (Object.keys(shades) as unknown as number[])
    .map(Number)
    .sort((a, b) => a - b)
    .map((step) => `  --${prefix}-${step}: ${shades[step]};`)
    .join("\n");
}

/** Primary / Background / Text 세 축 음영을 하나의 :root 블록으로 */
export function buildThemeCssExport(
  primary: Record<number, string>,
  background: Record<number, string>,
  text: Record<number, string>,
): string {
  return [
    ":root {",
    "  /* Primary scale */",
    formatShadesAsCssVars("color-primary", primary),
    "  /* Background scale */",
    formatShadesAsCssVars("color-background", background),
    "  /* Text scale */",
    formatShadesAsCssVars("color-text", text),
    "}",
  ].join("\n");
}

/** 디자인 토큰·Figma 연동용 JSON (역할별 100–900) */
export function buildThemeJsonExport(
  primary: Record<number, string>,
  background: Record<number, string>,
  text: Record<number, string>,
): string {
  return JSON.stringify({ primary, background, text }, null, 2);
}

/**
 * 팔레트 중 채도가 가장 높은 색을 액센트 후보로 선택 (브랜드 페이지 보조)
 */
export function pickAccentHex(paletteHex: string[]): string | null {
  if (paletteHex.length === 0) return null;
  let best = paletteHex[0];
  let bestS = -1;
  for (const hex of paletteHex) {
    const { r, g, b } = hexToRgb(hex);
    const { s } = rgbToHsl(r, g, b);
    if (s > bestS) {
      bestS = s;
      best = hex;
    }
  }
  return best;
}
