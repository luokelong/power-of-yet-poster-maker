import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { POSTER_PRESETS, PosterCanvas, THEME_OPTIONS } from './components/PosterCanvas';
import type {
  HostContext,
  HostTier,
  PaperSize,
  PosterPreset,
  PosterStatement,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface PosterFormState extends Record<string, unknown> {
  headline: string;
  coreWord: string;
  statements: PosterStatement[];
  footerCredit: string;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'power-of-yet-poster-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const MAX_HEADLINE_LEN = 40;
const MAX_CORE_WORD_LEN = 12;
const MAX_STATEMENT_LEN = 38;
const MAX_FOOTER_LEN = 64;
const MIN_STATEMENTS = 3;
const MAX_STATEMENTS = 9;

function buildStatements(phrases: string[], prefix = 'stmt'): PosterStatement[] {
  return phrases.map((text, index) => ({
    id: `${prefix}-${index + 1}`,
    text,
  }));
}

const DEFAULT_PRESET = POSTER_PRESETS[0];

const DEFAULT_FORM_STATE: PosterFormState = {
  headline: DEFAULT_PRESET.headline,
  coreWord: DEFAULT_PRESET.coreWord,
  statements: buildStatements(DEFAULT_PRESET.statements, 'default'),
  footerCredit: '',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeStatements(
  raw: unknown,
  fallback: PosterStatement[]
): PosterStatement[] {
  if (!Array.isArray(raw)) {
    return fallback;
  }

  const cleaned: PosterStatement[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < raw.length && cleaned.length < MAX_STATEMENTS; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const candidate = entry as Record<string, unknown>;
    if (typeof candidate.text !== 'string') {
      continue;
    }
    const rawId =
      typeof candidate.id === 'string' && candidate.id.trim().length > 0
        ? candidate.id.trim().slice(0, 32)
        : `restored-${i + 1}`;
    const uniqueId = seenIds.has(rawId) ? `${rawId}-${i + 1}` : rawId;
    seenIds.add(uniqueId);
    cleaned.push({
      id: uniqueId,
      text: candidate.text.slice(0, MAX_STATEMENT_LEN),
    });
  }

  return cleaned.length >= MIN_STATEMENTS ? cleaned : fallback;
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: PosterFormState
): PosterFormState {
  const headline =
    typeof raw.headline === 'string'
      ? raw.headline.slice(0, MAX_HEADLINE_LEN)
      : defaults.headline;
  const coreWord =
    typeof raw.coreWord === 'string'
      ? raw.coreWord.slice(0, MAX_CORE_WORD_LEN)
      : defaults.coreWord;
  const statements = sanitizeStatements(raw.statements, defaults.statements);
  const footerCredit =
    typeof raw.footerCredit === 'string'
      ? raw.footerCredit.slice(0, MAX_FOOTER_LEN)
      : defaults.footerCredit;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    headline,
    coreWord,
    statements,
    footerCredit,
    paperSize,
    themeId,
  };
}

function toSafeFilename(headline: string, coreWord: string): string {
  const combined = `${headline.trim()} ${coreWord.trim()}`.trim();
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const { headline, coreWord, statements, footerCredit, paperSize, themeId } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof PosterFormState>(field: K, value: PosterFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const statementInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const pendingFocusIdRef = useRef<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    const focusId = pendingFocusIdRef.current;
    if (focusId) {
      const targetInput = statementInputRefs.current[focusId];
      if (targetInput) {
        targetInput.focus();
      }
      pendingFocusIdRef.current = null;
    }
  }, [statements]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleApplyPreset = useCallback(
    (preset: PosterPreset) => {
      setFormState((prev) => ({
        ...prev,
        headline: preset.headline,
        coreWord: preset.coreWord,
        statements: buildStatements(preset.statements, preset.id),
      }));
      showToast({
        tone: 'info',
        title: `${preset.name} preset applied`,
        detail: `Loaded ${preset.statements.length} reframe statements for "${preset.headline} ${preset.coreWord}".`,
      });
    },
    [setFormState, showToast]
  );

  const handleUpdateStatement = useCallback(
    (id: string, nextText: string) => {
      setFormState((prev) => ({
        ...prev,
        statements: prev.statements.map((item) =>
          item.id === id ? { ...item, text: nextText.slice(0, MAX_STATEMENT_LEN) } : item
        ),
      }));
    },
    [setFormState]
  );

  const handleMoveStatement = useCallback(
    (index: number, direction: -1 | 1) => {
      setFormState((prev) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= prev.statements.length) {
          return prev;
        }
        const next = [...prev.statements];
        const [moved] = next.splice(index, 1);
        next.splice(targetIndex, 0, moved);
        return { ...prev, statements: next };
      });
    },
    [setFormState]
  );

  const handleRemoveStatement = useCallback(
    (id: string) => {
      setFormState((prev) => {
        if (prev.statements.length <= MIN_STATEMENTS) {
          return prev;
        }
        return {
          ...prev,
          statements: prev.statements.filter((item) => item.id !== id),
        };
      });
    },
    [setFormState]
  );

  const handleAddStatement = useCallback(() => {
    setFormState((prev) => {
      if (prev.statements.length >= MAX_STATEMENTS) {
        return prev;
      }
      const newId = `custom-${Date.now()}-${prev.statements.length + 1}`;
      pendingFocusIdRef.current = newId;
      return {
        ...prev,
        statements: [...prev.statements, { id: newId, text: '' }],
      };
    });
  }, [setFormState]);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default Power of Yet poster, US Letter paper size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const activePresetId = useMemo(() => {
    const matched = POSTER_PRESETS.find(
      (preset) =>
        preset.headline === headline &&
        preset.coreWord === coreWord &&
        preset.statements.length === statements.length &&
        preset.statements.every((phrase, idx) => statements[idx]?.text === phrase)
    );
    return matched?.id ?? null;
  }, [headline, coreWord, statements]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';
  const displayCoreWordPreview = (coreWord.trim() || 'YET').toUpperCase();

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(headline, coreWord);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Poster Header & Presets */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Poster Header &amp; Presets
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Mindset Preset Packs */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-700">
            Mindset Presets
          </span>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Mindset presets">
            {POSTER_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100/80'
                  }`}
                >
                  <span className="block text-xs font-semibold leading-tight truncate">
                    {preset.name}
                  </span>
                  <span
                    className={`block mt-0.5 text-[11px] leading-tight truncate ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {preset.statements.length} phrases
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="poster-headline" className="text-xs font-medium text-slate-700">
                Headline
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {headline.length}/{MAX_HEADLINE_LEN}
              </span>
            </div>
            <input
              id="poster-headline"
              type="text"
              value={headline}
              maxLength={MAX_HEADLINE_LEN}
              onChange={(e) => updateFormField('headline', e.target.value)}
              placeholder="The Power of"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="poster-core-word" className="text-xs font-medium text-slate-700">
                Core Word
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {coreWord.length}/{MAX_CORE_WORD_LEN}
              </span>
            </div>
            <input
              id="poster-core-word"
              type="text"
              value={coreWord}
              maxLength={MAX_CORE_WORD_LEN}
              onChange={(e) => updateFormField('coreWord', e.target.value)}
              placeholder="YET"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm font-semibold uppercase tracking-wide text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Your core word appears in the multicolored hero title and automatically updates every{' '}
          <span className="font-semibold text-slate-700">...{displayCoreWordPreview}</span>{' '}
          reframe row.
        </p>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="poster-footer-credit" className="text-xs font-medium text-slate-700">
              Footer Credit <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {footerCredit.length}/{MAX_FOOTER_LEN}
            </span>
          </div>
          <input
            id="poster-footer-credit"
            type="text"
            value={footerCredit}
            maxLength={MAX_FOOTER_LEN}
            onChange={(e) => updateFormField('footerCredit', e.target.value)}
            placeholder="Ms. Carter's Classroom · Room 204"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Reframe Statements */}
      <section aria-labelledby="section-statements" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-statements" className="text-xs font-semibold text-slate-900">
            2. Reframe Statements
          </h2>
          <span className="text-[11px] text-slate-500 font-mono font-tabular whitespace-nowrap">
            {statements.length}/{MAX_STATEMENTS} rows
          </span>
        </div>

        <div className="space-y-2">
          {statements.map((item, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === statements.length - 1;
            const canDelete = statements.length > MIN_STATEMENTS;

            return (
              <div key={item.id} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-4 text-[11px] font-mono font-tabular text-slate-400 text-right shrink-0 select-none"
                >
                  {idx + 1}
                </span>

                <input
                  ref={(el) => {
                    statementInputRefs.current[item.id] = el;
                  }}
                  type="text"
                  value={item.text}
                  maxLength={MAX_STATEMENT_LEN}
                  aria-label={`Statement ${idx + 1}`}
                  onChange={(e) => handleUpdateStatement(item.id, e.target.value)}
                  placeholder="Enter a growth reframe phrase"
                  className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={isFirst}
                    onClick={() => handleMoveStatement(idx, -1)}
                    aria-label={`Move statement ${idx + 1} up`}
                    className="w-8 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isLast}
                    onClick={() => handleMoveStatement(idx, 1)}
                    aria-label={`Move statement ${idx + 1} down`}
                    className="w-8 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!canDelete}
                    onClick={() => handleRemoveStatement(item.id)}
                    aria-label={`Remove statement ${idx + 1}`}
                    className="w-8 h-9 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:text-slate-200 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={statements.length >= MAX_STATEMENTS}
          onClick={handleAddStatement}
          className="w-full min-h-[38px] px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-xs font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-100/70 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {statements.length >= MAX_STATEMENTS
              ? `Maximum ${MAX_STATEMENTS} Statements Reached`
              : 'Add Statement'}
          </span>
        </button>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; in your PDF viewer so
          poster proportions, bars, and margins print accurately.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Ready for Standard Frames
          </strong>
          Built with a 36 pt (0.5 in) print-safe margin on all sides so lettering clears frame
          rabbets cleanly in standard 8.5 × 11 in or A4 frames.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Crisp Vector Output
          </strong>
          Every bar and letter exports as scalable vector graphics—ideal for classroom laminating,
          counseling office framing, or print-shop enlargements.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Power of Yet Poster Maker"
      toolSubtitle="Printable growth mindset & mental health poster"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <PosterCanvas
          headline={headline}
          coreWord={coreWord}
          statements={statements}
          footerCredit={footerCredit}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
