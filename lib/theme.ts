/**
 * RALLY design tokens — "Field" design system (chosen 2026-11-05).
 *
 * Single source of truth. `tailwind.config.js` imports `tailwindTheme` from
 * this file, so NativeWind classes (`bg-primary`, `rounded-card`, `text-title1`)
 * and the raw values below never drift apart. Don't retype values elsewhere.
 *
 * Rules (see docs/design-system.md):
 * - Red (`danger`, `severity.high/critical`) is ONLY for incidents and severity.
 * - Coral is brand/mascot only — it reads as red, so never use it for status. Peach marks the selected calendar day.
 * - Points use `points` (yellow); success uses `success` (green).
 * - Every colored status also carries an icon or label, never color alone.
 */

export const palette = {
  forest: '#4E6E33',
  forestPressed: '#405C29',
  sage: '#7A9C58',
  sageMist: '#E7F0DD',
  coral: '#FF7167',
  peach: '#FFB795',
  peachTint: '#FFE7DD',
  blush: '#FFF3EC',
  cream: '#FFF8F3',
  sageBg: '#F1F6EA',
  white: '#FFFFFF',
  ink: '#2A2420',
  ink2: '#6A5F57',
  /** Disabled controls only: 2.8:1 on cream, below WCAG AA for text. Use ink2 for secondary text. */
  ink3: '#A0948A',
  ink4: '#3D3530',
  line: '#F1E4D9',
  surface2: '#FFEFE6',
  sun: '#F6C945',
  sunTint: '#FDF3D2',
  crimson: '#B5122F',
  crimsonTint: '#FBE2E6',
  amber: '#946200',
  amberTint: '#FCEFCB',
  stone: '#5E544C',
  stoneTint: '#EFEAE5',
} as const;

/** Semantic colors — use these names in code, not palette names. */
export const colors = {
  bg: palette.cream,
  surface: palette.white,
  surface2: palette.surface2,
  line: palette.line,

  ink: palette.ink,
  ink2: palette.ink2,
  ink3: palette.ink3,

  /** Primary actions. White text passes AA (5.8:1). */
  primary: palette.forest,
  primaryPressed: palette.forestPressed,
  onPrimary: palette.white,

  /** Accent / active states. Sage + white text is only 3.1:1 — use for large text or fills without text. */
  accent: palette.sage,
  accentSoft: palette.sageMist,
  onAccent: palette.ink,

  /** Brand-only colors. Coral is NEVER a status color. */
  coral: palette.coral,
  peach: palette.peach,
  peachTint: palette.peachTint,

  inverse: palette.ink,
  inverse2: palette.ink4,
  onInverse: palette.cream,

  success: palette.forest,
  successSoft: palette.sageMist,
  points: palette.sun,
  pointsSoft: palette.sunTint,

  /** Incidents only. */
  danger: palette.crimson,
  dangerSoft: palette.crimsonTint,
  onDanger: palette.white,

  warn: palette.amber,
  warnSoft: palette.amberTint,
  info: palette.stone,
  infoSoft: palette.stoneTint,
} as const;

/** Background gradient (top → bottom). Needs a gradient view to render; `bg` is the solid fallback. */
export const backgroundGradient = [palette.blush, '#FFF9F5', palette.sageBg] as const;

export type Severity = 'low' | 'medium' | 'high' | 'critical';

/** Severity always pairs a glyph with its label so meaning isn't carried by color alone. */
export const severity: Record<Severity, { bg: string; fg: string; glyph: string }> = {
  low: { bg: colors.infoSoft, fg: colors.info, glyph: '○' },
  medium: { bg: colors.warnSoft, fg: colors.warn, glyph: '◐' },
  high: { bg: colors.dangerSoft, fg: colors.danger, glyph: '▲' },
  critical: { bg: colors.danger, fg: colors.onDanger, glyph: '◆' },
};

/**
 * Font family names as registered by `useRallyFonts()` (lib/fonts.ts).
 * React Native can't set variable-font axes, so the Cursive Geologica look
 * comes from a static instance: assets/fonts/GeologicaCursive-SemiBold.ttf
 * (Geologica CRSV=1, SHRP=0, wght=650).
 */
export const fonts = {
  display: 'GeologicaCursive-SemiBold',
  body: 'ReadexPro_400Regular',
  bodyMedium: 'ReadexPro_500Medium',
  bodySemibold: 'ReadexPro_600SemiBold',
} as const;

/**
 * Type scale. letterSpacing is in px (React Native has no `em`):
 * large text is tightened, small text loosened slightly. Body text ≥ 16.
 */
export const type = {
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -1 },
  title1: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  title2: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.26 },
  headline: { fontFamily: fonts.bodySemibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.09 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodyStrong: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20, letterSpacing: 0.08 },
  /** Metadata only — never instructions or anything a volunteer must read. */
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, letterSpacing: 0.13 },
  button: { fontFamily: fonts.bodySemibold, fontSize: 17, lineHeight: 22, letterSpacing: -0.08 },
} as const;

export type TypeVariant = keyof typeof type;

/** 4-pt grid. */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  12: 48,
} as const;

export const radius = {
  chip: 8,
  input: 14,
  tile: 18,
  card: 28,
  sheet: 28,
  pill: 999,
} as const;

/** Minimum touch target (AGENTS.md: ≥ 48 px). */
export const touch = { min: 48, buttonLg: 52 } as const;

/** Warm, soft shadows (RN `boxShadow`, New Architecture). */
export const shadow = {
  card: '0px 2px 6px rgba(120, 70, 40, 0.05), 0px 12px 32px rgba(120, 70, 40, 0.07)',
  float: '0px 10px 30px rgba(0, 0, 0, 0.18)',
} as const;

/**
 * Motion: springs described by damping ratio + response (seconds), per the
 * apple-design guidance. `toAnimatedSpring` converts to RN Animated config.
 */
export const motion = {
  /** Default UI: critically damped, no overshoot. */
  spring: { dampingRatio: 1, response: 0.35 },
  /** Only after a gesture with momentum (flick, throw, drag release). */
  springMomentum: { dampingRatio: 0.8, response: 0.35 },
  press: { scale: 0.97, iconScale: 0.94, durationMs: 100 },
  reducedMotionFadeMs: 200,
} as const;

export function toAnimatedSpring(
  s: { dampingRatio: number; response: number },
  mass = 1,
): { stiffness: number; damping: number; mass: number } {
  const omega = (2 * Math.PI) / s.response;
  return { stiffness: omega * omega * mass, damping: 2 * s.dampingRatio * omega * mass, mass };
}

/**
 * Tailwind/NativeWind theme extension. Imported by tailwind.config.js —
 * paste-free: edit tokens above, not the config.
 */
export const tailwindTheme = {
  colors: {
    ...colors,
    'severity-low': severity.low.fg,
    'severity-low-bg': severity.low.bg,
    'severity-medium': severity.medium.fg,
    'severity-medium-bg': severity.medium.bg,
    'severity-high': severity.high.fg,
    'severity-high-bg': severity.high.bg,
    'severity-critical': severity.critical.fg,
    'severity-critical-bg': severity.critical.bg,
  },
  fontFamily: {
    display: [fonts.display],
    body: [fonts.body],
    'body-medium': [fonts.bodyMedium],
    'body-semibold': [fonts.bodySemibold],
  },
  fontSize: Object.fromEntries(
    Object.entries(type).map(([k, v]) => [
      k,
      [`${v.fontSize}px`, { lineHeight: `${v.lineHeight}px`, letterSpacing: `${v.letterSpacing}px` }],
    ]),
  ) as Record<TypeVariant, [string, { lineHeight: string; letterSpacing: string }]>,
  spacing: Object.fromEntries(Object.entries(spacing).map(([k, v]) => [k, `${v}px`])),
  borderRadius: Object.fromEntries(Object.entries(radius).map(([k, v]) => [k, `${v}px`])),
  minHeight: { touch: `${touch.min}px`, 'button-lg': `${touch.buttonLg}px` },
  minWidth: { touch: `${touch.min}px` },
  boxShadow: shadow,
} as const;

export const theme = {
  palette,
  colors,
  backgroundGradient,
  severity,
  fonts,
  type,
  spacing,
  radius,
  touch,
  shadow,
  motion,
} as const;

export default theme;
