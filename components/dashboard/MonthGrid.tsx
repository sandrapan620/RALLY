import { View } from 'react-native';

import { AppText, PressableScale, type DayStripItem } from '@/components/ui';
import { strings } from '@/lib/strings';

type MonthGridProps = {
  weeks: (DayStripItem | null)[][];
  selectedKey: string;
  onSelect: (key: string) => void;
};

/**
 * Month view of the Dashboard calendar. Matches DayStrip: the selected day sits
 * in a coral circle (brand, not status) and a dot marks days with an event.
 */
export function MonthGrid({ weeks, selectedKey, onSelect }: MonthGridProps) {
  return (
    <View className="gap-1">
      <View className="flex-row" importantForAccessibility="no-hide-descendants">
        {strings.ui.weekdayLetters.map((letter, i) => (
          <AppText key={i} variant="caption" tone="ink2" className="flex-1 text-center font-body-medium">
            {letter}
          </AppText>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} className="flex-row">
          {week.map((d, i) => {
            if (!d) return <View key={i} className="flex-1" />;
            const selected = d.key === selectedKey;
            const a11y = [d.a11yDate, d.hasShift ? strings.ui.dayHasShift : null].filter(Boolean).join(', ');
            return (
              <PressableScale
                key={d.key}
                onPress={() => onSelect(d.key)}
                accessibilityRole="button"
                accessibilityLabel={a11y}
                accessibilityState={{ selected }}
                pressedScale={0.95}
                wrapperStyle={{ flex: 1 }}
                className="min-h-touch items-center justify-center gap-0.5"
              >
                <View className={`h-9 w-9 items-center justify-center rounded-pill ${selected ? 'bg-coral' : ''}`}>
                  <AppText variant="bodyStrong" numeric>
                    {d.day}
                  </AppText>
                </View>
                <View className={`h-1.5 w-1.5 rounded-pill bg-accent ${d.hasShift && !selected ? '' : 'opacity-0'}`} />
              </PressableScale>
            );
          })}
        </View>
      ))}
    </View>
  );
}
