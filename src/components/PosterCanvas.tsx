import type {
  HostTier,
  PaperConfig,
  PosterPreset,
  PosterStatement,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp monochrome bars for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#E5E7EB]', 'bg-[#18181B]'],
  },
  {
    id: 'boho-earth',
    name: 'Boho Earth',
    description: 'Muted earth-tone pastel bars & multicolored hero word',
    isPro: true,
    swatchClasses: ['bg-[#69858C]', 'bg-[#E3B6B5]', 'bg-[#D48A5E]'],
  },
  {
    id: 'calm-sage',
    name: 'Calm Sage',
    description: 'Soothing botanical greens on warm alabaster paper',
    isPro: true,
    swatchClasses: ['bg-[#F7F9F6]', 'bg-[#7E9B8C]', 'bg-[#4A6B5D]'],
  },
  {
    id: 'classic-navy',
    name: 'Classic Navy',
    description: 'Academic serif typography with navy & antique gold',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#A6864B]'],
  },
];

export const POSTER_PRESETS: PosterPreset[] = [
  {
    id: 'growth-mindset',
    name: 'Growth Mindset',
    description: 'Classic classroom & study reframes',
    headline: 'The Power of',
    coreWord: 'YET',
    statements: [
      "I don't know",
      "This doesn't work",
      "I don't understand this",
      "This doesn't make sense",
      "I'm not good at this",
      "I can't do this",
      "I don't get it",
    ],
  },
  {
    id: 'self-compassion',
    name: 'Self-Compassion',
    description: 'Calm emotional resilience reminders',
    headline: 'The Power of',
    coreWord: 'YET',
    statements: [
      "I don't feel calm",
      'This feels too heavy',
      "I haven't figured it out",
      "I'm not ready for this",
      "I haven't found my balance",
      "I don't feel confident",
      "I'm not where I want to be",
    ],
  },
  {
    id: 'kids-elementary',
    name: 'Kids & Classroom',
    description: 'Encouraging phrases for young learners',
    headline: 'The Power of',
    coreWord: 'YET',
    statements: [
      "I can't read this",
      'This is too hard',
      "I don't know how",
      "I can't solve this problem",
      "I didn't get it right",
      "I can't reach my goal",
    ],
  },
  {
    id: 'therapy-healing',
    name: 'Therapy & Healing',
    description: 'Supportive counseling room affirmations',
    headline: 'The Power of',
    coreWord: 'YET',
    statements: [
      "I haven't healed from this",
      "I don't trust the process",
      "I can't let this go",
      "I don't feel strong enough",
      "I haven't found my voice",
      "I'm not at peace with it",
      "I can't see the way forward",
    ],
  },
];

interface RowStyle {
  barFill: string;
  barStroke: string | null;
  barTextFill: string;
  suffixFill: string;
}

interface PosterThemePalette {
  pageFill: string;
  headlineFill: string;
  dotsFill: string;
  footerCreditFill: string;
  heroLetterColors: string[];
  rows: RowStyle[];
  headlineFont: string;
  heroFont: string;
  barFont: string;
  suffixFont: string;
  footerFont: string;
  outerFrameStroke: string | null;
  innerFrameStroke: string | null;
  accentOrnamentColor: string | null;
  barRadius: number;
}

const THEME_PALETTES: Record<ThemeId, PosterThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    headlineFill: '#18181B',
    dotsFill: '#27272A',
    footerCreditFill: '#6B7280',
    heroLetterColors: ['#18181B', '#3F3F46', '#52525B', '#27272A', '#52525B', '#18181B'],
    rows: [
      { barFill: '#F4F4F5', barStroke: '#3F3F46', barTextFill: '#111111', suffixFill: '#3F3F46' },
      { barFill: '#EAECEF', barStroke: '#52525B', barTextFill: '#111111', suffixFill: '#52525B' },
      { barFill: '#F4F4F5', barStroke: '#27272A', barTextFill: '#111111', suffixFill: '#27272A' },
      { barFill: '#E4E4E7', barStroke: '#27272A', barTextFill: '#111111', suffixFill: '#3F3F46' },
      { barFill: '#F4F4F5', barStroke: '#52525B', barTextFill: '#111111', suffixFill: '#52525B' },
      { barFill: '#EAECEF', barStroke: '#3F3F46', barTextFill: '#111111', suffixFill: '#27272A' },
      { barFill: '#F4F4F5', barStroke: '#3F3F46', barTextFill: '#111111', suffixFill: '#52525B' },
      { barFill: '#E4E4E7', barStroke: '#52525B', barTextFill: '#111111', suffixFill: '#3F3F46' },
      { barFill: '#F4F4F5', barStroke: '#27272A', barTextFill: '#111111', suffixFill: '#27272A' },
    ],
    headlineFont: '"Helvetica", Arial, sans-serif',
    heroFont: '"Helvetica", Arial, sans-serif',
    barFont: '"Helvetica", Arial, sans-serif',
    suffixFont: '"Helvetica", Arial, sans-serif',
    footerFont: '"Helvetica", Arial, sans-serif',
    outerFrameStroke: null,
    innerFrameStroke: null,
    accentOrnamentColor: null,
    barRadius: 2,
  },
  'boho-earth': {
    pageFill: '#FFFFFF',
    headlineFill: '#1C1917',
    dotsFill: '#1C1917',
    footerCreditFill: '#78716C',
    heroLetterColors: ['#69858C', '#BA7E76', '#C89B3C', '#D28A5D', '#A7999F', '#7F98AB'],
    rows: [
      { barFill: '#BDB1B6', barStroke: null, barTextFill: '#18181B', suffixFill: '#A3959B' },
      { barFill: '#E2B6B5', barStroke: null, barTextFill: '#18181B', suffixFill: '#D49E9D' },
      { barFill: '#C4A88E', barStroke: null, barTextFill: '#18181B', suffixFill: '#B39377' },
      { barFill: '#69858C', barStroke: null, barTextFill: '#141414', suffixFill: '#69858C' },
      { barFill: '#CFA968', barStroke: null, barTextFill: '#18181B', suffixFill: '#C39952' },
      { barFill: '#D58B5E', barStroke: null, barTextFill: '#18181B', suffixFill: '#CC7E4F' },
      { barFill: '#8CA2B3', barStroke: null, barTextFill: '#18181B', suffixFill: '#7D95A7' },
      { barFill: '#A6B39D', barStroke: null, barTextFill: '#18181B', suffixFill: '#8FA085' },
      { barFill: '#C99B95', barStroke: null, barTextFill: '#18181B', suffixFill: '#B6847E' },
    ],
    headlineFont: '"Helvetica", Arial, sans-serif',
    heroFont: '"Helvetica", Arial, sans-serif',
    barFont: '"Helvetica", Arial, sans-serif',
    suffixFont: '"Helvetica", Arial, sans-serif',
    footerFont: '"Helvetica", Arial, sans-serif',
    outerFrameStroke: null,
    innerFrameStroke: null,
    accentOrnamentColor: null,
    barRadius: 2,
  },
  'calm-sage': {
    pageFill: '#F7F9F6',
    headlineFill: '#24352D',
    dotsFill: '#33483E',
    footerCreditFill: '#5E7267',
    heroLetterColors: ['#4C6D5F', '#769483', '#8E8875', '#5D7D6E', '#7E9886', '#4C6D5F'],
    rows: [
      { barFill: '#C7D6CA', barStroke: null, barTextFill: '#1C2C24', suffixFill: '#6D8879' },
      { barFill: '#D9E1D4', barStroke: null, barTextFill: '#1C2C24', suffixFill: '#7F9278' },
      { barFill: '#B2C6BB', barStroke: null, barTextFill: '#1C2C24', suffixFill: '#5E7C6F' },
      { barFill: '#638073', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#527063' },
      { barFill: '#CDD5BF', barStroke: null, barTextFill: '#1C2C24', suffixFill: '#788868' },
      { barFill: '#92AC9E', barStroke: null, barTextFill: '#182620', suffixFill: '#5F7D6E' },
      { barFill: '#BCC8BC', barStroke: null, barTextFill: '#1C2C24', suffixFill: '#6B7E6C' },
      { barFill: '#7D998B', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#5B786A' },
      { barFill: '#D2DBD0', barStroke: null, barTextFill: '#1C2C24', suffixFill: '#6D8272' },
    ],
    headlineFont: '"Helvetica", Arial, sans-serif',
    heroFont: '"Helvetica", Arial, sans-serif',
    barFont: '"Helvetica", Arial, sans-serif',
    suffixFont: '"Helvetica", Arial, sans-serif',
    footerFont: '"Helvetica", Arial, sans-serif',
    outerFrameStroke: null,
    innerFrameStroke: null,
    accentOrnamentColor: '#8CA396',
    barRadius: 3,
  },
  'classic-navy': {
    pageFill: '#FFFFFF',
    headlineFill: '#1B365D',
    dotsFill: '#1B365D',
    footerCreditFill: '#5B6C82',
    heroLetterColors: ['#1B365D', '#A6864B', '#355378', '#1B365D', '#8C6F39', '#4A6688'],
    rows: [
      { barFill: '#1B365D', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#1B365D' },
      { barFill: '#355378', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#355378' },
      { barFill: '#516E90', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#476486' },
      { barFill: '#28456A', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#28456A' },
      { barFill: '#A6864B', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#94753D' },
      { barFill: '#445F7D', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#445F7D' },
      { barFill: '#647E9B', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#55708E' },
      { barFill: '#223C5E', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#223C5E' },
      { barFill: '#8E7240', barStroke: null, barTextFill: '#FFFFFF', suffixFill: '#8E7240' },
    ],
    headlineFont: '"Times", Georgia, serif',
    heroFont: '"Times", Georgia, serif',
    barFont: '"Times", Georgia, serif',
    suffixFont: '"Times", Georgia, serif',
    footerFont: '"Times", Georgia, serif',
    outerFrameStroke: '#1B365D',
    innerFrameStroke: '#A6864B',
    accentOrnamentColor: null,
    barRadius: 1.5,
  },
};

function getCharAdvanceFactor(char: string, isSerif: boolean, isBold: boolean): number {
  const boldBoost = isBold ? 1.05 : 1.0;
  const serifScale = isSerif ? 0.94 : 1.0;
  let base = 0.56;

  if (char === ' ') {
    base = 0.28;
  } else if ("ilI1|!'.,:;".includes(char)) {
    base = 0.27;
  } else if ('fjrt()[]-'.includes(char)) {
    base = 0.35;
  } else if ('abcdeghknopqsuvxyz023456789?'.includes(char)) {
    base = 0.56;
  } else if ('mwMW'.includes(char)) {
    base = 0.86;
  } else if ('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.includes(char)) {
    base = 'I'.includes(char) ? 0.32 : 'JFLTPYZ'.includes(char) ? 0.64 : 'MW'.includes(char) ? 0.9 : 0.72;
  } else {
    base = 0.58;
  }

  return base * boldBoost * serifScale;
}

function estimateTextWidth(
  text: string,
  fontSize: number,
  isSerif: boolean,
  isBold: boolean,
  extraLetterSpacing = 0
): number {
  if (!text) {
    return 0;
  }
  let width = 0;
  for (let i = 0; i < text.length; i += 1) {
    width += getCharAdvanceFactor(text[i], isSerif, isBold) * fontSize;
  }
  if (text.length > 1 && extraLetterSpacing > 0) {
    width += (text.length - 1) * extraLetterSpacing;
  }
  return width;
}

function layoutHeroLetters(
  word: string,
  fontSize: number,
  letterGap: number,
  centerX: number,
  isSerif: boolean
): Array<{ char: string; x: number; index: number }> {
  const chars = Array.from(word);
  if (chars.length === 0) {
    return [];
  }

  const widths = chars.map(
    (char) => getCharAdvanceFactor(char, isSerif, true) * fontSize
  );
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * letterGap;
  let cursorX = centerX - totalWidth / 2;

  return chars.map((char, index) => {
    const w = widths[index];
    const x = cursorX + w / 2;
    cursorX += w + letterGap;
    return { char, x, index };
  });
}

export interface PosterCanvasProps {
  headline: string;
  coreWord: string;
  statements: PosterStatement[];
  footerCredit: string;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function PosterCanvas({
  headline,
  coreWord,
  statements,
  footerCredit,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: PosterCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;
  const isSerif = themeId === 'classic-navy';

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;
  const isA4 = paper.id === 'a4';

  const displayHeadline = headline.trim() || 'The Power of';
  const displayCoreWord = (coreWord.trim() || 'YET').toUpperCase();
  const displayFooterCredit = footerCredit.trim();
  const visibleStatements =
    statements.length > 0
      ? statements
      : [{ id: 'fallback-1', text: "I don't know" }];

  // 1. Headline sizing & placement
  const headlineMaxWidth = innerW - (isSerif ? 64 : 44);
  const baseHeadlineSize = isA4 ? 41 : 39;
  const rawHeadlineWidth = estimateTextWidth(displayHeadline, baseHeadlineSize, isSerif, false, 1.2);
  const headlineFontSize =
    rawHeadlineWidth > headlineMaxWidth
      ? Math.max(20, (baseHeadlineSize * headlineMaxWidth) / rawHeadlineWidth)
      : baseHeadlineSize;
  const headlineY = innerY + (isSerif ? 74 : isA4 ? 72 : 64);

  // 2. Multicolored hero word sizing & deterministic letter layout
  const heroMaxWidth = innerW - (isSerif ? 72 : 52);
  const baseHeroSize =
    displayCoreWord.length <= 3
      ? isA4
        ? 92
        : 88
      : displayCoreWord.length <= 5
        ? 74
        : 60;
  const baseHeroGap =
    displayCoreWord.length <= 3
      ? baseHeroSize * 0.24
      : displayCoreWord.length <= 6
        ? baseHeroSize * 0.14
        : baseHeroSize * 0.08;
  const rawHeroWidth = estimateTextWidth(displayCoreWord, baseHeroSize, isSerif, true, baseHeroGap);
  const heroScale = rawHeroWidth > heroMaxWidth ? heroMaxWidth / rawHeroWidth : 1;
  const heroFontSize = Math.max(34, baseHeroSize * heroScale);
  const heroLetterGap = baseHeroGap * heroScale;
  const heroBaselineY = headlineY + Math.max(76, heroFontSize * 1.06);
  const heroLetters = layoutHeroLetters(
    displayCoreWord,
    heroFontSize,
    heroLetterGap,
    centerX,
    isSerif
  );

  // 3. Adaptive vertical rhythm for 3–9 statements
  const rowCount = visibleStatements.length;
  const footerWatermarkY = innerY + innerH - (isSerif ? 14 : 6);
  const footerCreditY = showFreeWatermark
    ? footerWatermarkY - 18
    : innerY + innerH - (isSerif ? 20 : 12);

  const footerTopBoundary = displayFooterCredit
    ? footerCreditY - 22
    : showFreeWatermark
      ? footerWatermarkY - 18
      : innerY + innerH - (isSerif ? 26 : 16);

  const ornamentReserve = palette.accentOrnamentColor ? 24 : 0;
  const listAreaTop = heroBaselineY + 34 + ornamentReserve;
  const listAreaHeight = Math.max(220, footerTopBoundary - listAreaTop);

  const preferredBarHeight =
    rowCount <= 5 ? 50 : rowCount === 6 ? 47 : rowCount === 7 ? 44 : rowCount === 8 ? 40 : 36;
  const preferredRowGap =
    rowCount <= 5 ? 20 : rowCount === 6 ? 17 : rowCount === 7 ? 15 : rowCount === 8 ? 13 : 11;

  const preferredTotalH =
    rowCount * preferredBarHeight + Math.max(0, rowCount - 1) * preferredRowGap;
  const verticalScale =
    preferredTotalH > listAreaHeight ? listAreaHeight / preferredTotalH : 1;

  const barHeight = preferredBarHeight * verticalScale;
  const rowGap = preferredRowGap * verticalScale;
  const actualListHeight =
    rowCount * barHeight + Math.max(0, rowCount - 1) * rowGap;
  const listStartY = listAreaTop + (listAreaHeight - actualListHeight) * 0.44;

  // 4. Horizontal spine geometry (right-aligned bars + ...COREWORD)
  const contentMarginInset = isSerif ? 28 : 16;
  const usableRowWidth = innerW - contentMarginInset * 2;
  const baseBarFontSize = Math.min(20.5, Math.max(14.5, barHeight * 0.44));
  const baseSuffixFontSize = Math.min(25, Math.max(16, barHeight * 0.56));

  // Scale suffix font down cleanly if user picks a long core word so bars keep generous space
  const maxSuffixAllowance = usableRowWidth * 0.34;
  const dotRadius = Math.max(1.9, Math.min(2.7, barHeight * 0.056));
  const dotSpacing = dotRadius * 3.1;
  const dotsBlockWidth = dotSpacing * 2 + dotRadius * 2;
  const dotsToWordGap = 7;
  const rawSuffixWordWidth = estimateTextWidth(
    displayCoreWord,
    baseSuffixFontSize,
    isSerif,
    true,
    baseSuffixFontSize * 0.04
  );
  const rawSuffixTotal = dotsBlockWidth + dotsToWordGap + rawSuffixWordWidth;
  const suffixFontSize =
    rawSuffixTotal > maxSuffixAllowance
      ? Math.max(
          13,
          (baseSuffixFontSize * (maxSuffixAllowance - dotsBlockWidth - dotsToWordGap)) /
            Math.max(1, rawSuffixWordWidth)
        )
      : baseSuffixFontSize;
  const suffixWordWidth = estimateTextWidth(
    displayCoreWord,
    suffixFontSize,
    isSerif,
    true,
    suffixFontSize * 0.04
  );
  const suffixTotalWidth = dotsBlockWidth + dotsToWordGap + suffixWordWidth;
  const spineGap = 13;
  const maxBarWidth = Math.max(180, usableRowWidth - spineGap - suffixTotalWidth);
  const minBarWidth = Math.min(138, maxBarWidth * 0.46);
  const barPadX = Math.max(14, barHeight * 0.36);

  const computedRows = visibleStatements.map((item, idx) => {
    const cleanText = item.text.trim() || 'Write your phrase';
    const naturalTextW = estimateTextWidth(cleanText, baseBarFontSize, isSerif, true, 0.2);
    const maxInnerTextW = Math.max(80, maxBarWidth - barPadX * 2);

    let fontSize = baseBarFontSize;
    let barWidth = Math.max(minBarWidth, naturalTextW + barPadX * 2);

    if (naturalTextW > maxInnerTextW) {
      barWidth = maxBarWidth;
      fontSize = Math.max(11.5, (baseBarFontSize * maxInnerTextW) / naturalTextW);
    }

    return {
      id: item.id,
      text: cleanText,
      isPlaceholder: item.text.trim().length === 0,
      barWidth,
      fontSize,
      style: palette.rows[idx % palette.rows.length],
    };
  });

  const longestBarWidth = computedRows.reduce(
    (max, row) => Math.max(max, row.barWidth),
    minBarWidth
  );
  const totalCompositionWidth = longestBarWidth + spineGap + suffixTotalWidth;
  const compositionLeftX = Math.max(
    innerX + contentMarginInset,
    centerX - totalCompositionWidth / 2
  );
  const spineX = compositionLeftX + longestBarWidth;
  const firstDotCx = spineX + spineGap + dotRadius;
  const suffixWordX = spineX + spineGap + dotsBlockWidth + dotsToWordGap;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <div
      key={paper.id}
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${displayHeadline} ${displayCoreWord} printable poster`}
      >
        {/* Full-bleed flat paper background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Classic Navy refined double-hairline academic border (safe margin inset) */}
        {palette.outerFrameStroke ? (
          <g>
            <rect
              x={innerX}
              y={innerY}
              width={innerW}
              height={innerH}
              fill="none"
              stroke={palette.outerFrameStroke}
              strokeWidth={1.25}
            />
            {palette.innerFrameStroke ? (
              <rect
                x={innerX + 5}
                y={innerY + 5}
                width={innerW - 10}
                height={innerH - 10}
                fill="none"
                stroke={palette.innerFrameStroke}
                strokeWidth={0.65}
              />
            ) : null}
          </g>
        ) : null}

        {/* Poster Headline ("The Power of") */}
        <text
          x={centerX}
          y={headlineY}
          fill={palette.headlineFill}
          fontFamily={palette.headlineFont}
          fontSize={headlineFontSize}
          fontWeight={400}
          letterSpacing={isSerif ? 0.8 : 1.1}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {displayHeadline}
        </text>

        {/* Multicolored Hero Emphasis Word ("YET") */}
        <g aria-label={displayCoreWord}>
          {heroLetters.map((letter) => (
            <text
              key={`${letter.index}-${letter.char}`}
              x={letter.x}
              y={heroBaselineY}
              fill={
                palette.heroLetterColors[
                  letter.index % palette.heroLetterColors.length
                ]
              }
              fontFamily={palette.heroFont}
              fontSize={heroFontSize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {letter.char}
            </text>
          ))}
        </g>

        {/* Calm Sage minimalist botanical divider sprig */}
        {palette.accentOrnamentColor ? (
          <g transform={`translate(${centerX}, ${heroBaselineY + 26})`}>
            <line
              x1={-54}
              y1={0}
              x2={-12}
              y2={0}
              stroke={palette.accentOrnamentColor}
              strokeWidth={0.85}
            />
            <line
              x1={12}
              y1={0}
              x2={54}
              y2={0}
              stroke={palette.accentOrnamentColor}
              strokeWidth={0.85}
            />
            <path
              d="M 0 3 C -3 -1 -6 -4 -8 -3 C -7 1 -3 4 0 3 Z"
              fill={palette.accentOrnamentColor}
            />
            <path
              d="M 0 3 C 3 -1 6 -4 8 -3 C 7 1 3 4 0 3 Z"
              fill={palette.accentOrnamentColor}
            />
            <circle cx={0} cy={-4} r={1.6} fill={palette.accentOrnamentColor} />
          </g>
        ) : null}

        {/* Staggered Reframe Statement Bars + "...YET" Spine */}
        <g>
          {computedRows.map((row, idx) => {
            const barY = listStartY + idx * (barHeight + rowGap);
            const barX = spineX - row.barWidth;
            const barCenterY = barY + barHeight / 2;
            const barTextBaselineY = barCenterY + row.fontSize * 0.34;
            const suffixBaselineY = barCenterY + suffixFontSize * 0.35;
            const dotCy = suffixBaselineY - dotRadius * 0.95;

            return (
              <g key={row.id}>
                <rect
                  x={barX}
                  y={barY}
                  width={row.barWidth}
                  height={barHeight}
                  rx={palette.barRadius}
                  ry={palette.barRadius}
                  fill={row.style.barFill}
                  stroke={row.style.barStroke ?? 'none'}
                  strokeWidth={row.style.barStroke ? 0.9 : 0}
                />

                <text
                  x={barX + row.barWidth / 2}
                  y={barTextBaselineY}
                  fill={row.isPlaceholder ? '#9CA3AF' : row.style.barTextFill}
                  fontFamily={palette.barFont}
                  fontSize={row.fontSize}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {row.text}
                </text>

                {/* Crisp 3-dot vector ellipsis */}
                <circle cx={firstDotCx} cy={dotCy} r={dotRadius} fill={palette.dotsFill} />
                <circle
                  cx={firstDotCx + dotSpacing}
                  cy={dotCy}
                  r={dotRadius}
                  fill={palette.dotsFill}
                />
                <circle
                  cx={firstDotCx + dotSpacing * 2}
                  cy={dotCy}
                  r={dotRadius}
                  fill={palette.dotsFill}
                />

                {/* Color-matched Core Emphasis Word suffix */}
                <text
                  x={suffixWordX}
                  y={suffixBaselineY}
                  fill={row.style.suffixFill}
                  fontFamily={palette.suffixFont}
                  fontSize={suffixFontSize}
                  fontWeight={700}
                  letterSpacing={suffixFontSize * 0.04}
                  textAnchor="start"
                  dominantBaseline="alphabetic"
                >
                  {displayCoreWord}
                </text>
              </g>
            );
          })}
        </g>

        {/* Optional Footer Credit / Attribution */}
        {displayFooterCredit ? (
          <text
            x={centerX}
            y={footerCreditY}
            fill={palette.footerCreditFill}
            fontFamily={palette.footerFont}
            fontSize={10}
            fontWeight={400}
            letterSpacing={0.5}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {displayFooterCredit}
          </text>
        ) : null}

        {/* Conditional Free-Tier Centered Footer Watermark (Never on Pro themes or Pro tier) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={footerWatermarkY}
            fill="#9CA3AF"
            fontFamily={palette.footerFont}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
