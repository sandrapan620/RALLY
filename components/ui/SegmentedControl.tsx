import { View } from 'react-native';

import { shadow } from '@/lib/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type SegmentedOption<T extends string> = { value: T; label: string };

export type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Filter tabs in a soft track; the selected one is a raised white pill. */
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View className="flex-row rounded-tile bg-surface2 p-1" accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            pressedScale={0.97}
            wrapperStyle={{ flex: 1 }}
            className={`min-h-touch items-center justify-center rounded-input ${selected ? 'bg-surface' : ''}`}
            style={selected ? { boxShadow: shadow.card } : undefined}
          >
            <AppText variant="label" tone={selected ? 'ink' : 'ink2'} className={selected ? 'font-body-semibold' : ''}>
              {option.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}
