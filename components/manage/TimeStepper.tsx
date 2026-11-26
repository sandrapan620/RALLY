import { IconMinus, IconPlus } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { AppText, IconButton } from '@/components/ui';
import { formatMinutes } from '@/lib/format';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const STEP = 30;
const MAX = 24 * 60 - STEP;

type TimeStepperProps = {
  label: string;
  /** Minutes since midnight. */
  value: number;
  onChange: (minutes: number) => void;
};

/** − 9:30 AM + in 30-minute steps. No native picker dependency needed. */
export function TimeStepper({ label, value, onChange }: TimeStepperProps) {
  return (
    <View className="flex-1 gap-2">
      <AppText variant="label">{label}</AppText>
      <View className="flex-row items-center justify-between gap-2 rounded-input border-[1.5px] border-line bg-surface p-1">
        <IconButton
          icon={<IconMinus color={colors.ink} size={20} />}
          onPress={() => onChange(Math.max(0, value - STEP))}
          accessibilityLabel={strings.manage.earlier(label)}
          disabled={value <= 0}
        />
        <AppText variant="bodyStrong" numeric accessibilityLiveRegion="polite" accessibilityLabel={`${label} ${formatMinutes(value)}`}>
          {formatMinutes(value)}
        </AppText>
        <IconButton
          icon={<IconPlus color={colors.ink} size={20} />}
          onPress={() => onChange(Math.min(MAX, value + STEP))}
          accessibilityLabel={strings.manage.later(label)}
          disabled={value >= MAX}
        />
      </View>
    </View>
  );
}
