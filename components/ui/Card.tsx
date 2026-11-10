import { View, type ViewProps } from 'react-native';

import { shadow } from '@/lib/theme';

const tones = {
  /** White card with the warm shadow. */
  default: 'bg-surface',
  /** "Now / next" — the current shift or the thing to act on. */
  highlight: 'bg-peachTint',
  /** Quiet grouping, no shadow. */
  muted: 'bg-surface2',
} as const;

export type CardTone = keyof typeof tones;

export type CardProps = ViewProps & {
  tone?: CardTone;
  className?: string;
};

export function Card({ tone = 'default', className = '', style, ...rest }: CardProps) {
  return (
    <View
      {...rest}
      className={`${tones[tone]} rounded-card p-4 gap-2 ${className}`}
      style={[tone === 'muted' ? null : { boxShadow: shadow.card }, style]}
    />
  );
}
