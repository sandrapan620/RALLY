import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';
import { severity as severityTokens, type Severity } from '@/lib/theme';

const LEVELS: Severity[] = ['low', 'medium', 'high', 'critical'];

type SeverityPickerProps = {
  value: Severity | null;
  onChange: (severity: Severity) => void;
};

/**
 * Four severity options in a row, each with its glyph, word and severity color
 * (red is allowed here: this is incident severity). The selected level gets a
 * thick ink border and a ✓, and its plain-language hint shows underneath.
 */
export function SeverityPicker({ value, onChange }: SeverityPickerProps) {
  return (
    <View className="gap-2">
      <View className="flex-row gap-2" accessibilityRole="radiogroup">
        {LEVELS.map((level) => {
          const t = severityTokens[level];
          const label = strings.ui.severity[level];
          const selected = value === level;
          return (
            <PressableScale
              key={level}
              onPress={() => onChange(level)}
              accessibilityRole="radio"
              accessibilityLabel={`${label}. ${strings.incidents.severityHints[level]}`}
              accessibilityState={{ checked: selected }}
              wrapperStyle={{ flex: 1 }}
              className={`min-h-[64px] items-center justify-center gap-0.5 rounded-tile px-1 ${
                selected ? 'border-[3px] border-ink' : 'border-[1.5px] border-transparent'
              }`}
              style={{ backgroundColor: t.bg }}
            >
              <AppText variant="label" style={{ color: t.fg }} importantForAccessibility="no">
                {selected ? '✓' : t.glyph}
              </AppText>
              <AppText variant="label" className="font-body-semibold" style={{ color: t.fg }} numberOfLines={1}>
                {label}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
