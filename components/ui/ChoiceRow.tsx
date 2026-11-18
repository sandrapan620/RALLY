import { View } from 'react-native';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type ChoiceRowProps = {
  title: string;
  body?: string;
  /** Optional emoji shown on the left. */
  emoji?: string;
  selected: boolean;
  onPress: () => void;
};

/**
 * One option in a single-choice list (role request, drop reason).
 * Selected state uses a border, a tint and a ✓, so it isn't carried by color alone.
 * Wrap a group in `<View accessibilityRole="radiogroup">`.
 */
export function ChoiceRow({ title, body, emoji, selected, onPress }: ChoiceRowProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={body ? `${title}. ${body}` : title}
      accessibilityState={{ checked: selected }}
      className={`min-h-[64px] flex-row items-center gap-3 rounded-tile border-[1.5px] px-4 py-3 ${
        selected ? 'border-primary bg-accentSoft' : 'border-line bg-surface'
      }`}
    >
      {emoji ? (
        <AppText variant="title2" importantForAccessibility="no">
          {emoji}
        </AppText>
      ) : null}
      <View className="flex-1">
        <AppText variant="headline">{title}</AppText>
        {body ? <AppText tone="ink2">{body}</AppText> : null}
      </View>
      <View
        className={`h-7 w-7 items-center justify-center rounded-pill border-[1.5px] ${
          selected ? 'border-primary bg-primary' : 'border-line'
        }`}
        importantForAccessibility="no"
      >
        {selected ? (
          <AppText variant="label" tone="onPrimary">
            ✓
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}
