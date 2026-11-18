import { View } from 'react-native';

import { strings } from '@/lib/strings';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type DayStripItem = {
  /** Stable key, e.g. ISO date `2028-07-26`. */
  key: string;
  /** Short weekday, e.g. "M". Format it in the event timezone before passing in. */
  weekday: string;
  /** Day of month, e.g. "26". */
  day: string;
  /** Full date for screen readers, e.g. "Wednesday, July 26". */
  a11yDate: string;
  hasShift?: boolean;
};

export type DayStripProps = {
  days: DayStripItem[];
  selectedKey: string;
  onSelect: (key: string) => void;
};

/**
 * Week strip for the Home calendar. The selected day's number sits in a coral
 * circle (brand, not status). A dot under the number marks days with shifts;
 * it's hidden on the selected day, whose shifts are listed below the strip.
 */
export function DayStrip({ days, selectedKey, onSelect }: DayStripProps) {
  return (
    <View className="flex-row gap-1" accessibilityRole="tablist">
      {days.map((d) => {
        const selected = d.key === selectedKey;
        const a11y = [d.a11yDate, d.hasShift ? strings.ui.dayHasShift : null]
          .filter(Boolean)
          .join(', ');
        return (
          <PressableScale
            key={d.key}
            onPress={() => onSelect(d.key)}
            accessibilityRole="tab"
            accessibilityLabel={a11y}
            accessibilityState={{ selected }}
            pressedScale={0.95}
            wrapperStyle={{ flex: 1 }}
            className="min-h-[72px] items-center justify-center gap-1"
          >
            <AppText variant="caption" tone="ink2" className="font-body-medium">
              {d.weekday}
            </AppText>
            <View className={`h-10 w-10 items-center justify-center rounded-pill ${selected ? 'bg-coral' : ''}`}>
              <AppText variant="headline" numeric>
                {d.day}
              </AppText>
            </View>
            <View className={`h-1.5 w-1.5 rounded-pill bg-accent ${d.hasShift && !selected ? '' : 'opacity-0'}`} />
          </PressableScale>
        );
      })}
    </View>
  );
}
