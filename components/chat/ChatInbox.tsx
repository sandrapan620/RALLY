import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConversationRow } from '@/components/chat/ConversationRow';
import { AppText, Button, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import type { Conversation } from '@/lib/mock/chat';
import { useConversations } from '@/lib/queries/chat';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.preview.chat;

/** Chat tab for every role: channels (group + announcements) then direct messages. */
export function ChatInbox() {
  const router = useRouter();
  const conversations = useConversations();

  if (conversations.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (conversations.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => conversations.refetch()} retrying={conversations.isRefetching} />
      </ScreenBackground>
    );
  }

  const list = conversations.data;
  const channels = list.filter((c) => c.kind !== 'direct');
  const direct = list.filter((c) => c.kind === 'direct');
  const open = (c: Conversation) =>
    router.push({ pathname: '/chat/[conversationId]', params: { conversationId: c.id } });

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 px-5 pb-24 pt-4"
          refreshControl={
            <RefreshControl
              refreshing={conversations.isRefetching}
              onRefresh={() => void conversations.refetch()}
              tintColor={colors.primary}
            />
          }
        >
          <View className="flex-row items-center justify-between gap-3">
            <AppText variant="title1" accessibilityRole="header">
              {s.title}
            </AppText>
            <Button label={s.newMessage} onPress={() => router.push('/chat/new')} size="md" />
          </View>

          {list.length === 0 ? (
            <EmptyState emoji="💬" title={s.emptyTitle} body={s.emptyBody} />
          ) : null}

          {channels.length > 0 ? (
            <View className="gap-3">
              <AppText variant="title2">{s.channelsTitle}</AppText>
              {channels.map((c) => (
                <ConversationRow key={c.id} conversation={c} onPress={() => open(c)} />
              ))}
            </View>
          ) : null}

          {direct.length > 0 ? (
            <View className="gap-3">
              <AppText variant="title2">{s.directMessagesTitle}</AppText>
              {direct.map((c) => (
                <ConversationRow key={c.id} conversation={c} onPress={() => open(c)} />
              ))}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
