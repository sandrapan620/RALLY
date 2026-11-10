import { View } from 'react-native';

import { AppText } from './AppText';

const tones = {
  neutral: { bg: 'bg-surface2', fg: 'text-ink2' },
  next: { bg: 'bg-accentSoft', fg: 'text-ink' },
  success: { bg: 'bg-successSoft', fg: 'text-success' },
  points: { bg: 'bg-pointsSoft', fg: 'text-ink' },
  warn: { bg: 'bg-warnSoft', fg: 'text-warn' },
} as const;

export type ChipTone = keyof typeof tones;

export type ChipProps = {
  label: string;
  tone?: ChipTone;
  /** Small symbol shown before the label (e.g. ✓, ★, ●) so status isn't color-only. */
  glyph?: string;
};

/** Read-only status label. Not touchable. For incident severity use SeverityChip. */
export function Chip({ label, tone = 'neutral', glyph }: ChipProps) {
  const t = tones[tone];
  return (
    <View
      className={`${t.bg} min-h-[32px] flex-row items-center gap-1.5 self-start rounded-pill px-3`}
      accessible
      accessibilityLabel={label}
    >
      {glyph ? (
        <AppText variant="caption" className={t.fg} importantForAccessibility="no">
          {glyph}
        </AppText>
      ) : null}
      <AppText variant="label" className={`${t.fg} font-body-semibold`}>
        {label}
      </AppText>
    </View>
  );
}
