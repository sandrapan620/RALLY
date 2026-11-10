import { Text, type TextProps } from 'react-native';

import type { TypeVariant } from '@/lib/theme';

const variantClass: Record<TypeVariant, string> = {
  display: 'font-display text-display',
  title1: 'font-display text-title1',
  title2: 'font-display text-title2',
  headline: 'font-body-semibold text-headline',
  body: 'font-body text-body',
  bodyStrong: 'font-body-semibold text-bodyStrong',
  label: 'font-body-medium text-label',
  caption: 'font-body text-caption',
  button: 'font-body-semibold text-button',
};

const toneClass = {
  ink: 'text-ink',
  ink2: 'text-ink2',
  /** Disabled only; fails AA contrast for readable text. */
  ink3: 'text-ink3',
  onPrimary: 'text-onPrimary',
  onAccent: 'text-onAccent',
  onInverse: 'text-onInverse',
  onDanger: 'text-onDanger',
  danger: 'text-danger',
  success: 'text-success',
} as const;

export type TextTone = keyof typeof toneClass;

export type AppTextProps = TextProps & {
  variant?: TypeVariant;
  tone?: TextTone;
  /** Tabular figures for times, counts and points. */
  numeric?: boolean;
  className?: string;
};

/** All text in the app goes through this so the type scale stays consistent. */
export function AppText({
  variant = 'body',
  tone = 'ink',
  numeric = false,
  className = '',
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      className={`${variantClass[variant]} ${toneClass[tone]} ${className}`}
      style={[numeric ? { fontVariant: ['tabular-nums'] } : null, style]}
    />
  );
}
