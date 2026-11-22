import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { strings } from '@/lib/strings';

const tones = {
  success: 'bg-successSoft',
  warn: 'bg-warnSoft',
  neutral: 'bg-surface2',
} as const;

type StatTileProps = {
  label: string;
  value: number;
  /** Shown under the number, e.g. "of 11". */
  detail?: string;
  /** Glyph before the label so the tile isn't read by color alone. */
  glyph: string;
  tone: keyof typeof tones;
};

/** Small headline number for the dashboard. Read-only. Use three in a row. */
export function StatTile({ label, value, detail, glyph, tone }: StatTileProps) {
  return (
    <View
      className={`flex-1 gap-1 rounded-tile p-3 ${tones[tone]}`}
      accessible
      accessibilityLabel={strings.dashboard.attendance.tileA11y(label, value)}
    >
      <AppText variant="label" numberOfLines={1}>
        {glyph} {label}
      </AppText>
      <AppText variant="title1" numeric>
        {value}
      </AppText>
      {detail ? (
        <AppText variant="label" tone="ink2" numeric numberOfLines={1}>
          {detail}
        </AppText>
      ) : null}
    </View>
  );
}
