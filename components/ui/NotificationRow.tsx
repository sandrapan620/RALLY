import { View } from 'react-native';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type NotificationRowProps = {
  /** Emoji icon, e.g. 🚨 incident, 💬 DM, 📣 announcement, ✅ confirmed. */
  emoji: string;
  title: string;
  body?: string;
  /** Pre-formatted relative time, e.g. "2 min ago". */
  time?: string;
  unread?: boolean;
  onPress: () => void;
};

export function NotificationRow({ emoji, title, body, time, unread = false, onPress }: NotificationRowProps) {
  const a11y = [title, body, time].filter(Boolean).join(', ');
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      pressedScale={0.98}
      className="min-h-[64px] flex-row items-center gap-3 rounded-tile bg-surface p-2.5"
    >
      <View className="h-11 w-11 items-center justify-center rounded-input bg-surface2">
        <AppText variant="title2" importantForAccessibility="no">
          {emoji}
        </AppText>
      </View>
      <View className="flex-1">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {title}
        </AppText>
        {body ? (
          <AppText variant="label" tone="ink2" numberOfLines={2}>
            {body}
          </AppText>
        ) : null}
      </View>
      {time ? (
        <AppText variant="caption" tone="ink2">
          {time}
        </AppText>
      ) : null}
      {unread ? <View className="h-2.5 w-2.5 rounded-pill bg-accent" /> : null}
    </PressableScale>
  );
}
