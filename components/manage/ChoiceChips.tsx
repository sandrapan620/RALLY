import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';

export type ChoiceChipOption<T extends string> = { value: T; label: string };

type ChoiceChipsProps<T extends string> = {
  options: ChoiceChipOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

/** Single choice as wrapping pills. Selected = dark fill + ✓, not color alone. */
export function ChoiceChips<T extends string>({ options, value, onChange }: ChoiceChipsProps<T>) {
  return (
    <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            className={`min-h-touch flex-row items-center gap-1.5 rounded-pill border-[1.5px] px-4 ${
              selected ? 'border-inverse bg-inverse' : 'border-line bg-surface'
            }`}
          >
            {selected ? (
              <AppText variant="label" tone="onInverse" importantForAccessibility="no">
                ✓
              </AppText>
            ) : null}
            <AppText variant="label" tone={selected ? 'onInverse' : 'ink'} className="font-body-semibold">
              {option.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}
