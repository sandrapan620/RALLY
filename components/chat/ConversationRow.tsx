import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { formatMessageTime } from '@/lib/format';
import type { Conversation } from '@/lib/mock/chat';
import { strings } from '@/lib/strings';

const s = strings.preview.chat;

const avatarGlyph = (c: Conversation) =>
  c.kind === 'group_channel' ? '#' : c.kind === 'announcements' ? '📣' : c.title.slice(0, 1);

type ConversationRowProps = {
  conversation: Conversation;
  onPress: () => void;
};

/** One inbox row: avatar, title, last message, time and unread count. */
export function ConversationRow({ conversation: c, onPress }: ConversationRowProps) {
  const unread = c.unreadCount > 0;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={s.openConversation(c.title, c.unreadCount)}
      className="min-h-[76px] flex-row items-center gap-3 rounded-tile bg-surface p-3"
    >
      <View
        className={`h-12 w-12 items-center justify-center bg-accentSoft ${c.kind === 'direct' ? 'rounded-pill' : 'rounded-input'}`}
      >
        <AppText variant="title2" importantForAccessibility="no">
          {avatarGlyph(c)}
        </AppText>
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
            {c.title}
          </AppText>
          <AppText variant="caption" tone="ink2">
            {formatMessageTime(c.lastMessageAt)}
          </AppText>
        </View>
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="label" tone={unread ? 'ink' : 'ink2'} numberOfLines={2} className="flex-1">
            {c.lastMessage}
          </AppText>
          {unread ? (
            <View className="rounded-pill bg-accentSoft px-2.5 py-1">
              <AppText variant="caption" className="font-body-semibold">
                {s.unread(c.unreadCount)}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
    </PressableScale>
  );
}
