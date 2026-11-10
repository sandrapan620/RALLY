import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { colors } from '@/lib/theme';
import { AppText, type TextTone } from './AppText';
import { PressableScale } from './PressableScale';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md';

type VariantStyle = { container: string; text: TextTone; spinner: string };

const variants: Record<ButtonVariant, VariantStyle> = {
  primary: { container: 'bg-primary', text: 'onPrimary', spinner: colors.onPrimary },
  accent: { container: 'bg-accent', text: 'onAccent', spinner: colors.onAccent },
  secondary: { container: 'bg-surface2', text: 'ink', spinner: colors.ink },
  ghost: { container: 'bg-transparent', text: 'ink', spinner: colors.ink },
  /** Incidents only (red is reserved for incidents and severity). */
  danger: { container: 'bg-danger', text: 'onDanger', spinner: colors.onDanger },
};

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  /** Shows a spinner and blocks presses. Use while waiting for the server. */
  loading?: boolean;
  icon?: ReactNode;
  /** Defaults to `label`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  disabled = false,
  loading = false,
  icon,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const inactive = disabled || loading;
  const v = variants[variant];
  const container = inactive && variant !== 'ghost' ? 'bg-surface2' : v.container;
  const textTone: TextTone = inactive ? 'ink3' : v.text;
  const height = size === 'lg' ? 'min-h-button-lg px-6' : 'min-h-touch px-5';

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      wrapperStyle={fullWidth ? { alignSelf: 'stretch' } : { alignSelf: 'flex-start' }}
      className={`${container} ${height} flex-row items-center justify-center rounded-pill`}
    >
      {loading ? (
        <ActivityIndicator color={v.spinner} />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {icon}
          <AppText
            variant="button"
            tone={textTone}
            className={variant === 'ghost' ? 'underline' : ''}
          >
            {label}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}
