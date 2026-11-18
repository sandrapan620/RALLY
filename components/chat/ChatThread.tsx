import { Stack, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MessageBubble } from '@/components/chat/MessageBubble';
import {
  AppText,
  BottomActionBar,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
  TextField,
} from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import { errorMessage } from '@/lib/errors';
import { formatDayShort, isToday, isYesterday } from '@/lib/format';
import { ME_ID, type Message } from '@/lib/mock/chat';
import {
  useBlockMember,
  useConversation,
  useMessages,
  useModeration,
  useReportMessage,
  useSendMessage,
} from '@/lib/queries/chat';
import { newRequestId } from '@/lib/requestId';
import { strings } from '@/lib/strings';

const s = strings.preview.chat;

const dayLabel = (iso: string) => (isToday(iso) ? s.today : isYesterday(iso) ? s.yesterday : formatDayShort(iso));

/** One conversation: messages oldest-first, report/block on others' messages, composer at the bottom. */
export function ChatThread() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const conversation = useConversation(conversationId);
  const messages = useMessages(conversationId);
  const moderation = useModeration();

  const title = conversation.data?.title ?? '';
  const header = <Stack.Screen options={{ title }} />;

  if (conversation.isPending || messages.isPending || moderation.isPending) {
    return (
      <ScreenBackground>
        {header}
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (conversation.isError || messages.isError || moderation.isError) {
    const retry = () => {
      conversation.refetch();
      messages.refetch();
      moderation.refetch();
    };
    return (
      <ScreenBackground>
        {header}
        <ErrorState onRetry={retry} />
      </ScreenBackground>
    );
  }
  if (!conversation.data) {
    return (
      <ScreenBackground>
        {header}
        <EmptyState emoji="🔍" title={s.notFoundTitle} />
      </ScreenBackground>
    );
  }

  return (
    <>
      {header}
      <Thread
        conversationId={conversation.data.id}
        kind={conversation.data.kind}
        directMemberId={conversation.data.memberId}
        messages={messages.data}
        reportedIds={moderation.data.reportedMessageIds}
        blockedIds={moderation.data.blockedMemberIds}
      />
    </>
  );
}

type ThreadProps = {
  conversationId: string;
  kind: 'group_channel' | 'announcements' | 'direct';
  directMemberId: string | null;
  messages: Message[];
  reportedIds: string[];
  blockedIds: string[];
};

function Thread({ conversationId, kind, directMemberId, messages, reportedIds, blockedIds }: ThreadProps) {
  const role = usePreviewRole();
  const headerHeight = useHeaderHeight();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [draft, setDraft] = useState('');
  const send = useSendMessage(conversationId);
  const report = useReportMessage();
  const block = useBlockMember();

  const readOnly = kind === 'announcements' && role !== 'manager';
  const blocked = directMemberId !== null && blockedIds.includes(directMemberId);

  const openActions = (message: Message) => {
    Alert.alert(s.messageActionsFor(message.authorName), undefined, [
      {
        text: s.reportMessage,
        onPress: () =>
          Alert.alert(s.reportMessage, s.reportMessageQuestion, [
            { text: s.cancel, style: 'cancel' },
            { text: s.reportConfirm, style: 'destructive', onPress: () => report.mutate(message.id) },
          ]),
      },
      {
        text: s.blockMember(message.authorName),
        onPress: () =>
          Alert.alert(s.blockMember(message.authorName), s.blockQuestion(message.authorName), [
            { text: s.cancel, style: 'cancel' },
            { text: s.blockConfirm, style: 'destructive', onPress: () => block.mutate(message.authorId) },
          ]),
      },
      { text: s.cancel, style: 'cancel' },
    ]);
  };

  const submit = () => {
    const body = draft.trim();
    if (!body) return;
    send.mutate({ body, requestId: newRequestId() }, { onSuccess: () => setDraft('') });
  };

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={headerHeight}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerClassName="gap-3 px-5 pb-6 pt-4"
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
          >
            {kind !== 'direct' ? (
              <AppText variant="label" tone="ink2" className="text-center">
                {kind === 'group_channel' ? s.groupDescription : s.announcementDescription}
              </AppText>
            ) : null}

            {messages.length === 0 ? <EmptyState emoji="👋" title={s.noMessages} /> : null}

            {messages.map((message, index) => {
              const own = message.authorId === ME_ID;
              const newDay = index === 0 || dayLabel(messages[index - 1].sentAt) !== dayLabel(message.sentAt);
              return (
                <View key={message.id} className="gap-3">
                  {newDay ? (
                    <AppText variant="caption" tone="ink2" className="self-center">
                      {dayLabel(message.sentAt)}
                    </AppText>
                  ) : null}
                  <MessageBubble
                    message={message}
                    own={own}
                    reported={reportedIds.includes(message.id)}
                    onOpenActions={own ? undefined : () => openActions(message)}
                  />
                </View>
              );
            })}
          </ScrollView>

          <BottomActionBar>
            {readOnly || blocked ? (
              <AppText variant="label" tone="ink2" className="py-2 text-center">
                {readOnly ? s.readOnly : s.blockedComposer}
              </AppText>
            ) : (
              <>
                <TextField
                  label={s.messageInputLabel}
                  placeholder={s.messagePlaceholder}
                  value={draft}
                  onChangeText={(value) => {
                    setDraft(value);
                    if (send.isError) send.reset();
                  }}
                  multiline
                  maxLength={2000}
                  error={send.isError ? `${s.sendFailed} ${errorMessage(send.error)}` : undefined}
                />
                <Button
                  label={s.send}
                  onPress={submit}
                  disabled={draft.trim().length === 0}
                  loading={send.isPending}
                  fullWidth
                />
              </>
            )}
          </BottomActionBar>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
