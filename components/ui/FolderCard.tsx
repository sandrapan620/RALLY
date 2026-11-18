import { View } from 'react-native';

import { AppText, type TextTone } from './AppText';
import { PressableScale } from './PressableScale';

const tones = {
  primary: { bg: 'bg-primary', text: 'onPrimary' as TextTone },
  peach: { bg: 'bg-peach', text: 'ink' as TextTone },
  sage: { bg: 'bg-accentSoft', text: 'ink' as TextTone },
  /** Points are always yellow (design-system rule 3). */
  points: { bg: 'bg-points', text: 'ink' as TextTone },
} as const;

export type FolderCardProps = {
  eyebrow: string;
  value: string;
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
  tone?: keyof typeof tones;
};

/**
 * Large "folder" tile for a headline number (tasks left, points this week).
 * Use in pairs: wrap two in a `flex-row gap-3` and give each `flex-1`.
 */
export function FolderCard({ eyebrow, value, label, onPress, accessibilityLabel, tone = 'primary' }: FolderCardProps) {
  const t = tones[tone];
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      wrapperStyle={{ flex: 1, paddingTop: 8 }}
      className="min-h-[150px]"
    >
      {/* folder tab */}
      <View className={`${t.bg} absolute -top-2 left-0 h-6 w-[56%] rounded-t-tile`} />
      <View className={`${t.bg} flex-1 justify-between rounded-card rounded-tl-none p-4`}>
        <AppText variant="label" tone={t.text} className="opacity-80">
          {eyebrow}
        </AppText>
        <View>
          <AppText variant="display" tone={t.text} numeric>
            {value}
          </AppText>
          <AppText variant="bodyStrong" tone={t.text}>
            {label}
          </AppText>
        </View>
      </View>
    </PressableScale>
  );
}
