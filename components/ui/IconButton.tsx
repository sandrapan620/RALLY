import type { ReactNode } from 'react';

import { motion, shadow } from '@/lib/theme';
import { PressableScale } from './PressableScale';

export type IconButtonProps = {
  icon: ReactNode;
  onPress: () => void;
  /** Required: icon-only buttons have no visible text. */
  accessibilityLabel: string;
  disabled?: boolean;
};

/** 48 × 48 round button for a single icon. */
export function IconButton({ icon, onPress, accessibilityLabel, disabled = false }: IconButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      pressedScale={motion.press.iconScale}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      className={`min-h-touch min-w-touch items-center justify-center rounded-pill bg-surface ${disabled ? 'opacity-40' : ''}`}
      style={{ boxShadow: shadow.card }}
    >
      {icon}
    </PressableScale>
  );
}
