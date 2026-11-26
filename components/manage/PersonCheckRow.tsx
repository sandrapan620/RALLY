import { IconSquare, IconSquareCheckFilled } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { colors } from '@/lib/theme';

type PersonCheckRowProps = {
  name: string;
  selected: boolean;
  onToggle: () => void;
  /** Shown instead of the checkbox when the person can't be picked (e.g. "Busy 9–1"). */
  blockedReason?: string;
};

/** A person to assign, with a checkbox. Blocked people are dimmed and say why. */
export function PersonCheckRow({ name, selected, onToggle, blockedReason }: PersonCheckRowProps) {
  const blocked = Boolean(blockedReason) && !selected;
  return (
    <PressableScale
      onPress={onToggle}
      disabled={blocked}
      accessibilityRole="checkbox"
      accessibilityLabel={blockedReason ? `${name}. ${blockedReason}` : name}
      accessibilityState={{ checked: selected, disabled: blocked }}
      className={`min-h-[56px] flex-row items-center gap-3 rounded-tile border-[1.5px] px-4 py-2 ${
        selected ? 'border-primary bg-accentSoft' : blocked ? 'border-transparent bg-surface2' : 'border-line bg-surface'
      }`}
    >
      {selected ? (
        <IconSquareCheckFilled color={colors.primary} size={28} />
      ) : (
        <IconSquare color={colors.ink2} size={28} strokeWidth={1.5} />
      )}
      <View className="flex-1">
        <AppText variant="bodyStrong" tone={blocked ? 'ink2' : 'ink'}>
          {name}
        </AppText>
        {blockedReason ? (
          <AppText variant="label" tone="ink2">
            {blockedReason}
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}
