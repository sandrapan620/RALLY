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

/** Week strip at the top of the schedule. Selected day is coral (brand, not status). */
export function DayStrip({ days, selectedKey, onSelect }: DayStripProps) {
  return (
    <View className="flex-row gap-1 px-4" accessibilityRole="tablist">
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
            className={`min-h-[64px] items-center justify-center gap-0.5 rounded-tile ${selected ? 'bg-coral' : ''}`}
          >
            <AppText variant="caption" tone={selected ? 'ink' : 'ink2'} className="font-body-medium">
              {d.weekday}
            </AppText>
            <AppText variant="headline" numeric>
              {d.day}
            </AppText>
            <View
              className={`h-1.5 w-1.5 rounded-pill ${selected ? 'bg-ink' : 'bg-accent'} ${d.hasShift ? '' : 'opacity-0'}`}
            />
          </PressableScale>
        );
      })}
    </View>
  );
}
