import { View } from 'react-native';

import { AppText, Card, Chip, PressableScale } from '@/components/ui';
import { formatTime } from '@/lib/format';
import type { Message } from '@/lib/mock/chat';
import { strings } from '@/lib/strings';

const s = strings.preview.chat;

type MessageBubbleProps = {
  message: Message;
  own: boolean;
  reported: boolean;
  /** Report / block menu. Not offered on your own messages. */
  onOpenActions?: () => void;
};

export function MessageBubble({ message, own, reported, onOpenActions }: MessageBubbleProps) {
  const body = (
    <Card tone={own ? 'highlight' : 'default'} className="gap-1">
      <View className="flex-row items-center justify-between gap-3">
        <AppText variant="label" className="flex-1">
          {message.authorName}
        </AppText>
        <AppText variant="caption" tone="ink2">
          {formatTime(message.sentAt)}
        </AppText>
      </View>
      <AppText>{message.body}</AppText>
      {reported ? <Chip label={s.reported} tone="warn" glyph="!" /> : null}
    </Card>
  );

  return (
    <View className={own ? 'ml-10' : 'mr-10'}>
      {onOpenActions ? (
        <PressableScale
          onLongPress={onOpenActions}
          accessibilityRole="button"
          accessibilityLabel={`${message.authorName}: ${message.body}`}
          accessibilityHint={s.messageActionsFor(message.authorName)}
          accessibilityActions={[{ name: 'longpress', label: s.messageActionsFor(message.authorName) }]}
          onAccessibilityAction={onOpenActions}
        >
          {body}
        </PressableScale>
      ) : (
        body
      )}
    </View>
  );
}
