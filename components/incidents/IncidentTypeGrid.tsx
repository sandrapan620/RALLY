import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import type { IncidentType } from '@/lib/mock/incidents';
import { strings } from '@/lib/strings';

const TYPES: IncidentType[] = ['medical', 'safety', 'security', 'facilities', 'lost_person', 'other'];

type IncidentTypeGridProps = {
  value: IncidentType | null;
  onChange: (type: IncidentType) => void;
};

/**
 * Two-column grid of incident types: one tap to pick. Selected shows a dark
 * border, a tint and a ✓, so it isn't carried by color alone.
 */
export function IncidentTypeGrid({ value, onChange }: IncidentTypeGridProps) {
  return (
    <View className="flex-row flex-wrap gap-3" accessibilityRole="radiogroup">
      {TYPES.map((type) => {
        const t = strings.incidents.types[type];
        const selected = value === type;
        return (
          <PressableScale
            key={type}
            onPress={() => onChange(type)}
            accessibilityRole="radio"
            accessibilityLabel={t.label}
            accessibilityState={{ checked: selected }}
            wrapperStyle={{ width: '47.5%', flexGrow: 1 }}
            className={`min-h-[72px] flex-row items-center gap-3 rounded-tile border-[1.5px] px-3 py-3 ${
              selected ? 'border-ink bg-surface2' : 'border-line bg-surface'
            }`}
          >
            <AppText variant="title2" importantForAccessibility="no">
              {t.emoji}
            </AppText>
            <AppText variant="bodyStrong" className="flex-1">
              {t.label}
            </AppText>
            {selected ? (
              <AppText variant="label" importantForAccessibility="no">
                ✓
              </AppText>
            ) : null}
          </PressableScale>
        );
      })}
    </View>
  );
}
