import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  Button,
  Chip,
  PressableScale,
  ScreenBackground,
} from '@/components/ui';
import type { PreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';
import { PreviewNotice } from '../PreviewNotice';

type ChatInboxProps = {
  role: PreviewRole;
};

const chat = strings.preview.chat;

export function ChatInbox({ role }: ChatInboxProps) {
  const router = useRouter();
  const channels = chat.conversationList.channels;

  const openConversation = (id: string, title: string) => {
    router.push({
      pathname: '/chat/[conversationId]',
      params: { conversationId: id, title },
    });
  };

  const renderConversation = (item: (typeof channels)[number] | (typeof chat.conversationList.direct)[number]) => {
    const title = chat[item.titleKey];
    const unread = item.unreadKey ? chat[item.unreadKey] : null;

    return (
      <PressableScale
        key={item.id}
        onPress={() => openConversation(item.id, title)}
        accessibilityRole="button"
        accessibilityLabel={`${chat.openConversation(title)}${unread ? chat.openUnread(item.unreadKey === 'unreadOne' ? 1 : 3) : ''}`}
        className="min-h-[76px] flex-row items-center gap-3 rounded-tile bg-surface p-3"
      >
        <View className="h-12 w-12 items-center justify-center rounded-input bg-surface2">
          <AppText variant="title2" importantForAccessibility="no">
            {item.kind === 'channel' ? '#' : item.kind === 'announcements' ? '📣' : title.slice(0, 1)}
          </AppText>
        </View>
        <View className="flex-1 gap-1">
          <View className="flex-row items-center justify-between gap-2">
            <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
              {title}
            </AppText>
            <AppText variant="caption" tone="ink2">
              {chat[item.timeKey]}
            </AppText>
          </View>
          <AppText variant="label" tone="ink2" numberOfLines={2}>
            {chat[item.previewKey]}
          </AppText>
        </View>
        {unread ? (
          <View className="rounded-pill bg-accentSoft px-2.5 py-1">
            <AppText variant="caption" className="font-body-semibold">
              {unread}
            </AppText>
          </View>
        ) : null}
      </PressableScale>
    );
  };

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-28 pt-4">
          <View className="flex-row items-center justify-between gap-3">
            <AppText variant="title1" accessibilityRole="header">
              {strings.screens.chat}
            </AppText>
            <Button
              label={chat.newMessage}
              onPress={() => router.push('/chat/new')}
              size="md"
            />
          </View>

          <PreviewNotice />

          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <AppText variant="title2">{chat.channelsTitle}</AppText>
              <Chip label={strings.roles[role]} tone="neutral" glyph="●" />
            </View>
            {channels.map(renderConversation)}
          </View>

          <View className="gap-3">
            <AppText variant="title2">{chat.directMessagesTitle}</AppText>
            {chat.conversationList.direct.map((item) => {
              const title = chat[item.titleKey];
              const unread = item.unreadKey ? chat[item.unreadKey] : null;
              return (
                <PressableScale
                  key={item.id}
                  onPress={() => openConversation(item.id, title)}
                  accessibilityRole="button"
                  accessibilityLabel={`${chat.openConversation(title)}${unread ? chat.openUnread(1) : ''}`}
                  className="min-h-[76px] flex-row items-center gap-3 rounded-tile bg-surface p-3"
                >
                  <View className="h-12 w-12 items-center justify-center rounded-pill bg-accentSoft">
                    <AppText variant="headline" importantForAccessibility="no">
                      {title.slice(0, 1)}
                    </AppText>
                  </View>
                  <View className="flex-1 gap-1">
                    <View className="flex-row items-center justify-between gap-2">
                      <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
                        {title}
                      </AppText>
                      <AppText variant="caption" tone="ink2">
                        {chat[item.timeKey]}
                      </AppText>
                    </View>
                    <AppText variant="label" tone="ink2" numberOfLines={2}>
                      {chat[item.previewKey]}
                    </AppText>
                  </View>
                  {unread ? (
                    <View className="rounded-pill bg-accentSoft px-2.5 py-1">
                      <AppText variant="caption" className="font-body-semibold">
                        {unread}
                      </AppText>
                    </View>
                  ) : null}
                </PressableScale>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
