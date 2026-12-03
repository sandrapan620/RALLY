import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConversationRow } from '@/components/chat/ConversationRow';
import { YourReportsSection } from '@/components/incidents/YourReportsSection';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { AddButton, AppText, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import type { Conversation } from '@/lib/mock/chat';
import { useConversations } from '@/lib/queries/chat';
import { useMyIncidents } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.preview.chat;

/**
 * Chat tab for every role: channels (group + announcements), direct messages,
 * then (for volunteers and leads) their incident reports as tickets.
 */
export function ChatInbox() {
  const router = useRouter();
  const conversations = useConversations();
  // Managers triage reports in the Incidents tab; they don't file them.
  const showReports = usePreviewRole() !== 'manager';
  const reports = useMyIncidents();
  const refresh = () => {
    void conversations.refetch();
    if (showReports) void reports.refetch();
  };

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
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={
            <RefreshControl
              refreshing={conversations.isRefetching || (showReports && reports.isRefetching)}
              onRefresh={refresh}
              tintColor={colors.primary}
            />
          }
        >
          <ScreenHeader
            title={s.title}
            accessory={<AddButton onPress={() => router.push('/chat/new')} accessibilityLabel={s.newMessage} />}
          />

          {list.length === 0 ? (
            <EmptyState title={s.emptyTitle} body={s.emptyBody} />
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

          {showReports ? <YourReportsSection /> : null}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
