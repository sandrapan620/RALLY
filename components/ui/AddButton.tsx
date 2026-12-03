import { IconPlus } from '@tabler/icons-react-native';

import { colors, motion } from '@/lib/theme';
import { PressableScale } from './PressableScale';

export type AddButtonProps = {
  onPress: () => void;
  /** Required: the button shows only a plus sign, e.g. "New message". */
  accessibilityLabel: string;
};

/** 48 × 48 round primary button with a plus sign, for "create new" in a screen header. */
export function AddButton({ onPress, accessibilityLabel }: AddButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      pressedScale={motion.press.iconScale}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className="min-h-touch min-w-touch items-center justify-center rounded-pill bg-primary"
    >
      <IconPlus color={colors.onPrimary} size={24} strokeWidth={2.5} />
    </PressableScale>
  );
}
