import { View } from 'react-native';

import { shadow } from '@/lib/theme';
import { AppText } from './AppText';
import { Button } from './Button';

export type BannerAction = { label: string; onPress: () => void; accessibilityLabel?: string };

export type PriorityBannerProps = {
  /** Emoji icon — quick to recognize at a glance. */
  emoji: string;
  title: string;
  subtitle?: string;
  primaryAction?: BannerAction;
  secondaryAction?: BannerAction;
};

/**
 * High-contrast floating block for the single most important thing right now
 * (shift starting, check-in open). Only one per screen.
 */
export function PriorityBanner({ emoji, title, subtitle, primaryAction, secondaryAction }: PriorityBannerProps) {
  return (
    <View
      className="mx-4 gap-3 rounded-card bg-inverse p-4"
      style={{ boxShadow: shadow.float }}
      accessibilityRole="summary"
    >
      <View className="flex-row items-start gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-input bg-inverse2">
          <AppText variant="title2" importantForAccessibility="no">
            {emoji}
          </AppText>
        </View>
        <View className="flex-1">
          <AppText variant="headline" tone="onInverse">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="label" tone="onInverse" className="opacity-75">
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      {primaryAction || secondaryAction ? (
        <View className="flex-row gap-2">
          {primaryAction ? (
            <View className="flex-1">
              <Button variant="accent" size="md" fullWidth {...primaryAction} />
            </View>
          ) : null}
          {secondaryAction ? (
            <View className="flex-1">
              <Button variant="secondary" size="md" fullWidth {...secondaryAction} />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
