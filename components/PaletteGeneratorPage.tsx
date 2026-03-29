"use client";

import { CodeBlock } from "@/components/CodeBlock";
import { ImagePreview } from "@/components/ImagePreview";
import { UploadZone } from "@/components/UploadZone";
import type { ExtractedSwatch } from "@/hooks/useColorExtract";
import { useColorExtract } from "@/hooks/useColorExtract";
import { buildThemeCssExport, buildThemeJsonExport, generateShades, normalizeHex, relativeLuminance, suggestRolesFromPalette } from "@/utils/color";
import { useCallback, useMemo, useState } from "react";

type Role = "primary" | "background" | "text";

const ROLE_LABEL: Record<Role, string> = {
  primary: "Primary",
  background: "배경",
  text: "텍스트",
};

/** 클릭 배정 시 선택된 역할 — 칩 버튼 강조 */
const ROLE_ACCENT: Record<Role, string> = {
  primary: "border-sky-500 bg-sky-50 text-sky-900 shadow-md ring-2 ring-sky-400 ring-offset-2 ring-offset-white dark:bg-sky-950/60 dark:text-sky-100 dark:ring-offset-zinc-950",
  background:
    "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-md ring-2 ring-emerald-400 ring-offset-2 ring-offset-white dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-offset-zinc-950",
  text: "border-violet-500 bg-violet-50 text-violet-900 shadow-md ring-2 ring-violet-400 ring-offset-2 ring-offset-white dark:bg-violet-950/50 dark:text-violet-100 dark:ring-offset-zinc-950",
};

/** 선택된 역할에 해당하는 입력란 강조 */
const ROLE_INPUT_HIGHLIGHT: Record<Role, string> = {
  primary: "border-sky-400 bg-sky-50/80 dark:border-sky-600 dark:bg-sky-950/30",
  background: "border-emerald-400 bg-emerald-50/80 dark:border-emerald-700 dark:bg-emerald-950/30",
  text: "border-violet-400 bg-violet-50/80 dark:border-violet-700 dark:bg-violet-950/30",
};

/** 추출 색 칩: 현재 역할(위 라디오)에 배정된 HEX와 같을 때 — 리스트에서 어떤 색이 쓰이는지 표시 */
const ROLE_EXTRACT_CHIP_SELECTED: Record<Role, string> = {
  primary: "z-[1] scale-[1.03] border-sky-500 shadow-lg ring-2 ring-sky-500 ring-offset-2 ring-offset-white dark:border-sky-400 dark:ring-sky-400 dark:ring-offset-zinc-950",
  background: "z-[1] scale-[1.03] border-emerald-500 shadow-lg ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:border-emerald-400 dark:ring-emerald-400 dark:ring-offset-zinc-950",
  text: "z-[1] scale-[1.03] border-violet-500 shadow-lg ring-2 ring-violet-500 ring-offset-2 ring-offset-white dark:border-violet-400 dark:ring-violet-400 dark:ring-offset-zinc-950",
};

const FALLBACK_PRIMARY = "#3B82F6";
const FALLBACK_BG = "#F8FAFC";
const FALLBACK_TEXT = "#0F172A";

/** 추출 HEX 목록으로 밝기·채도 기준 추천 역할 → 기본값 (팔레트 생성기 초기 상태) */
function roleDefaultsFromExtractSignature(signature: string) {
  if (!signature) {
    return { primary: FALLBACK_PRIMARY, bg: FALLBACK_BG, text: FALLBACK_TEXT };
  }
  const hexes = signature.split("|");
  const s = suggestRolesFromPalette(hexes);
  return { primary: s.primary, bg: s.background, text: s.text };
}

type WorkspaceProps = {
  previewUrl: string;
  colors: ExtractedSwatch[];
  loading: boolean;
  error: string | null;
  extractFromFile: (f: File) => Promise<void>;
  clear: () => void;
  initialPrimary: string;
  initialBg: string;
  initialText: string;
};

/**
 * key(workspaceKey)로 리마운트되어 추출이 바뀔 때마다 기준색이 추천값으로 맞춰짐 (effect 없이)
 */
function PaletteGeneratorWorkspace({ previewUrl, colors, loading, error, extractFromFile, clear, initialPrimary, initialBg, initialText }: WorkspaceProps) {
  const [primaryHex, setPrimaryHex] = useState(initialPrimary);
  const [bgHex, setBgHex] = useState(initialBg);
  const [textHex, setTextHex] = useState(initialText);
  const [assignTarget, setAssignTarget] = useState<Role>("primary");

  const setRoleHex = useCallback((role: Role, hex: string) => {
    const h = normalizeHex(hex);
    if (role === "primary") setPrimaryHex(h);
    else if (role === "background") setBgHex(h);
    else setTextHex(h);
  }, []);

  const applySwatchToTarget = useCallback(
    (hex: string) => {
      setRoleHex(assignTarget, hex);
    },
    [assignTarget, setRoleHex]
  );

  /** 위에서 고른 역할에 지금 들어가 있는 기준색 (추출 칩과 비교해 “현재 색” 표시) */
  const hexForActiveRole = useMemo(() => {
    if (assignTarget === "primary") return normalizeHex(primaryHex);
    if (assignTarget === "background") return normalizeHex(bgHex);
    return normalizeHex(textHex);
  }, [assignTarget, primaryHex, bgHex, textHex]);

  const primaryShades = useMemo(() => generateShades(primaryHex), [primaryHex]);
  const bgShades = useMemo(() => generateShades(bgHex), [bgHex]);
  const textShades = useMemo(() => generateShades(textHex), [textHex]);

  const safePrimary = normalizeHex(primaryHex);
  const safeBg = normalizeHex(bgHex);
  const safeText = normalizeHex(textHex);

  const cssExport = useMemo(() => buildThemeCssExport(primaryShades, bgShades, textShades), [primaryShades, bgShades, textShades]);
  const jsonExport = useMemo(() => buildThemeJsonExport(primaryShades, bgShades, textShades), [primaryShades, bgShades, textShades]);

  return (
    <div className='grid gap-10 lg:grid-cols-2'>
      <div className='space-y-4'>
        <UploadZone onFile={(f) => void extractFromFile(f)} disabled={loading} />
        {previewUrl && (
          <div className='space-y-2'>
            <div className='flex justify-between'>
              <span className='text-sm font-medium'>참고 이미지</span>
              <button type='button' onClick={clear} className='text-sm text-zinc-500 hover:underline'>
                초기화
              </button>
            </div>
            <ImagePreview src={previewUrl} alt='팔레트 참고 이미지' />
          </div>
        )}

        {colors.length > 0 && (
          <div className='space-y-3 rounded-xl border border-sky-200/80 bg-sky-50/50 p-4 dark:border-sky-900/40 dark:bg-sky-950/20'>
            <p className='text-sm font-semibold text-zinc-800 dark:text-zinc-100'>추출 색 활용</p>
            <p className='text-xs text-zinc-600 dark:text-zinc-400'>
              아래「역할별 기준 색」은 밝기·채도를 보고 자동으로 맞춰 둔 값이에요. 역할을 고른 뒤 칩을 누르거나 HEX를 직접 수정해 바꿀 수 있어요. 입력란에 포커스하면 역할이 바뀝니다.
            </p>

            <div className='space-y-2'>
              <div className='flex flex-wrap gap-2' role='radiogroup' aria-label='배정할 역할'>
                {(["primary", "background", "text"] as Role[]).map((role) => (
                  <button
                    key={role}
                    type='button'
                    role='radio'
                    aria-checked={assignTarget === role}
                    onClick={() => setAssignTarget(role)}
                    className={[
                      "rounded-full border-2 px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
                      assignTarget === role
                        ? ROLE_ACCENT[role]
                        : "border-transparent bg-white/80 text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900/80 dark:text-zinc-400 dark:ring-zinc-600 dark:hover:bg-zinc-800",
                    ].join(" ")}
                  >
                    {assignTarget === role ? "✓ " : ""}
                    {ROLE_LABEL[role]}
                  </button>
                ))}
              </div>
            </div>

            <div className='flex flex-wrap gap-2'>
              {colors.map((sw: ExtractedSwatch, i: number) => {
                const matchesActiveRole = normalizeHex(sw.hex) === hexForActiveRole;
                return (
                  <button
                    key={`${sw.hex}-${i}`}
                    type='button'
                    onClick={() => applySwatchToTarget(sw.hex)}
                    title={`${sw.hex} → ${ROLE_LABEL[assignTarget]}에 적용`}
                    aria-current={matchesActiveRole || undefined}
                    className={[
                      "group relative flex flex-col items-center gap-1 rounded-lg border bg-white p-1.5 shadow-sm transition dark:bg-zinc-900",
                      matchesActiveRole ? ROLE_EXTRACT_CHIP_SELECTED[assignTarget] : "border-zinc-200 hover:ring-2 hover:ring-sky-400/80 dark:border-zinc-600",
                    ].join(" ")}
                  >
                    <div className='h-10 w-10 rounded-md border border-black/10 shadow-inner' style={{ backgroundColor: sw.hex }} />
                    <span className='max-w-[4.5rem] truncate font-mono text-[10px] text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200'>{sw.hex}</span>
                    <span className='text-[9px] text-zinc-400' title='WCAG 상대 명도(밝을수록 큼)'>
                      명도 {Math.round(relativeLuminance(sw.hex) * 100)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className='space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-950'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <p className='text-sm font-semibold text-zinc-800 dark:text-zinc-100'>역할별 기준 색 (HEX)</p>
          </div>
          {(["primary", "background", "text"] as Role[]).map((role) => {
            const selected = assignTarget === role;
            return (
              <div key={role} className={["rounded-xl border-2 p-3 transition", selected ? ROLE_INPUT_HIGHLIGHT[role] : "border-transparent bg-transparent"].join(" ")}>
                <label className='flex flex-col gap-1 text-sm'>
                  <span className='flex items-center gap-2'>
                    <span className={selected ? "font-semibold text-zinc-900 dark:text-zinc-50" : "text-zinc-600 dark:text-zinc-400"}>{ROLE_LABEL[role]}</span>
                    {selected && <span className='rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900'>적용</span>}
                  </span>
                  <input
                    className={[
                      "rounded-lg border px-3 py-2 font-mono text-sm",
                      selected ? "border-zinc-400 bg-white dark:border-zinc-500 dark:bg-zinc-950" : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900",
                    ].join(" ")}
                    value={role === "primary" ? primaryHex : role === "background" ? bgHex : textHex}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (role === "primary") setPrimaryHex(v);
                      else if (role === "background") setBgHex(v);
                      else setTextHex(v);
                    }}
                    onFocus={() => setAssignTarget(role)}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </div>

      <div className='space-y-8'>
        {loading && <p className='text-sm text-zinc-600'>불러오는 중…</p>}
        {error && <p className='rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200'>{error}</p>}

        <section>
          <h2 className='mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50'>음영 스케일 (100–900)</h2>
          <p className='mb-3 text-xs text-zinc-500 dark:text-zinc-400'>스와치에 마우스를 올리면 단계와 HEX가 표시됩니다.</p>
          <div className='space-y-4'>
            {(
              [
                ["Primary", primaryShades],
                ["Background", bgShades],
                ["Text", textShades],
              ] as const
            ).map(([label, shades]) => (
              <div key={label}>
                <p className='mb-1 text-xs font-medium uppercase tracking-wide text-zinc-500'>{label}</p>
                <div className='flex flex-wrap gap-1'>
                  {Object.entries(shades).map(([step, hex]) => (
                    <div key={step} className='flex flex-col items-center gap-1'>
                      <div className='h-10 w-8 rounded-md border border-zinc-200 shadow-sm dark:border-zinc-700' style={{ backgroundColor: hex }} title={`${step}: ${hex}`} />
                      <span className='text-[9px] font-mono text-zinc-500'>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className='mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50'>프리뷰</h2>
          <div className='rounded-2xl border border-zinc-200 p-6 shadow-sm dark:border-zinc-700' style={{ backgroundColor: bgShades[100] ?? safeBg }}>
            <div className='rounded-xl border border-black/5 bg-white/90 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/80' style={{ color: textShades[800] ?? safeText }}>
              <p className='text-sm font-medium opacity-80'>카드 컴포넌트</p>
              <p className='mt-1 text-base'>배경·본문·강조색의 대비를 한눈에 확인하세요.</p>
              <button
                type='button'
                className='mt-4 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white shadow transition hover:opacity-95'
                style={{ backgroundColor: primaryShades[500] ?? safePrimary }}
              >
                버튼
              </button>
            </div>
          </div>
        </section>

        <section className='space-y-3'>
          <h2 className='text-lg font-semibold text-zinc-900 dark:text-zinc-50'>내보내기</h2>
          <p className='text-xs text-zinc-500 dark:text-zinc-400'>위 음영이 `--color-primary-100` 형태로 묶입니다. 프로젝트 `globals.css`나 토큰 저장소에 붙여 넣으세요.</p>
          <CodeBlock title='CSS 변수 (:root)' code={cssExport} language='css' />
          <CodeBlock title='JSON (역할별 스케일)' code={jsonExport} language='json' />
        </section>
      </div>
    </div>
  );
}

/**
 * /palette — 추출 색을 역할에 배정 → 100–900 음영 생성 → CSS/JSON 복사
 */
export function PaletteGeneratorPage() {
  const { previewUrl, colors, loading, error, extractFromFile, clear } = useColorExtract({
    colorCount: 8,
  });

  const colorsSignature = useMemo(() => colors.map((c) => c.hex).join("|"), [colors]);
  const defaults = useMemo(() => roleDefaultsFromExtractSignature(colorsSignature), [colorsSignature]);

  /** 추출 결과가 바뀔 때마다 리마운트 → 역할별 기준색이 밝기·채도 추천으로 초기화 */
  const workspaceKey = colorsSignature || "pending-palette";

  const hasImage = Boolean(previewUrl);

  return (
    <div className='mx-auto max-w-6xl flex-1 px-4 py-10 sm:px-6'>
      <div className='mb-10 max-w-2xl'>
        <h1 className='text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50'>팔레트 생성기</h1>
        <p className='mt-2 text-zinc-600 dark:text-zinc-400'>
          추출한 색으로 Primary·배경·텍스트를 밝기·채도 기준으로 먼저 맞춘 뒤, 필요하면 칩이나 HEX 입력으로 조정합니다. 100–900 음영과 CSS·JSON 토큰을 복사할 수 있어요.
        </p>
      </div>

      {!hasImage && (
        <div className='grid gap-8 lg:grid-cols-[1fr_1.1fr]'>
          <div className='space-y-4'>
            <UploadZone onFile={(f) => void extractFromFile(f)} disabled={loading} />
          </div>
          <div aria-hidden className='min-h-0' />
        </div>
      )}

      {hasImage && previewUrl && (
        <PaletteGeneratorWorkspace
          key={workspaceKey}
          previewUrl={previewUrl}
          colors={colors}
          loading={loading}
          error={error}
          extractFromFile={extractFromFile}
          clear={clear}
          initialPrimary={defaults.primary}
          initialBg={defaults.bg}
          initialText={defaults.text}
        />
      )}
    </div>
  );
}
