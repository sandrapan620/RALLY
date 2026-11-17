import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  BottomActionBar,
  Button,
  Card,
  Chip,
  EmptyState,
  IconButton,
  ScreenBackground,
  TextField,
} from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';
import { PreviewNotice } from '../PreviewNotice';

const chat = strings.preview.chat;

type PreviewMessage = {
  id: string;
  author: string;
  body: string;
  time: string;
  day: string;
  own: boolean;
};

function getSeededMessages(conversationId: string): PreviewMessage[] {
  const entry = Object.entries(chat.messages).find(([id]) => id === conversationId);
  if (!entry) return [];

  return entry[1].map((message) => ({
    id: message.id,
    author: chat[message.author],
    body: chat[message.body],
    time: message.time,
    day: chat[message.day],
    own: message.author === 'memberYou',
  }));
}

export function ChatThread() {
  const router = useRouter();
  const role = usePreviewRole();
  const params = useLocalSearchParams<{ conversationId: string; personId?: string; title?: string }>();
  const conversationId = params.conversationId;
  const isAnnouncement = conversationId === 'announcements';
  const isGroup = conversationId === 'group-channel';
  const personId = params.personId ?? conversationId.replace(/^dm-/, '');
  const person = chat.groupMembers.find((member) => member.id === personId);
  const title =
    params.title ??
    (isAnnouncement ? chat.announcements : isGroup ? chat.groupChannel : person?.name ?? chat.directMessagesTitle);
  const seededMessages = getSeededMessages(conversationId);
  const [sentMessages, setSentMessages] = useState<PreviewMessage[]>([]);
  const [reportedIds, setReportedIds] = useState<string[]>([]);
  const [blockedMember, setBlockedMember] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const messages = [...seededMessages, ...sentMessages];
  const reportMessage = (messageId: string) => {
    Alert.alert(chat.reportMessage, chat.reportMessageQuestion, [
      { text: chat.reportDismiss, style: 'cancel' },
      {
        text: chat.reportConfirm,
        onPress: () => {
          setReportedIds((current) => [...new Set([...current, messageId])]);
          Alert.alert(chat.reportNoticeLabel, chat.reportSent);
        },
      },
    ]);
  };

  const blockMember = (name: string) => {
    Alert.alert(chat.blockMember, chat.blockQuestion(name), [
      { text: chat.blockDismiss, style: 'cancel' },
      {
        text: chat.blockConfirm,
        onPress: () => setBlockedMember(name),
      },
    ]);
  };

  const openMessageActions = (message: PreviewMessage) => {
    const memberName =
      !isGroup && !isAnnouncement
        ? (person?.name ?? title)
        : message.own
          ? (isAnnouncement ? chat.sampleManager : chat.sampleAri)
          : message.author;

    Alert.alert(chat.messageActions, chat.messageActionsFor(message.author), [
      { text: chat.reportMessage, onPress: () => reportMessage(message.id) },
      {
        text: chat.blockMember,
        onPress: () => blockMember(memberName),
      },
      { text: chat.reportDismiss, style: 'cancel' },
    ]);
  };

  const sendMessage = () => {
    const body = draft.trim();
    if (!body) {
      Alert.alert(strings.screens.chat, chat.emptyMessageError);
      return;
    }

    setSentMessages((current) => [
      ...current,
      {
        id: `preview-${Date.now()}`,
        author: chat.memberYou,
        body,
        time: chat.previewTime,
        day: chat.todayLabel,
        own: true,
      },
    ]);
    setDraft('');
  };

  const readOnlyAnnouncement = isAnnouncement && role !== 'manager';
  const composerBlocked = blockedMember !== null && !isGroup && !isAnnouncement;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
        >
          <ScrollView
            contentContainerClassName="gap-4 px-5 pb-64 pt-4"
            keyboardShouldPersistTaps="handled"
          >
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1 gap-1">
                <AppText variant="title1" accessibilityRole="header">
                  {title}
                </AppText>
                <AppText variant="label" tone="ink2">
                  {isGroup ? chat.groupDescription : isAnnouncement ? chat.announcementDescription : chat.previewTitle}
                </AppText>
              </View>
              {isAnnouncement && role === 'manager' ? (
                <Chip label={chat.managerBadge} tone="next" glyph="●" />
              ) : null}
            </View>
            <Button
              label={chat.backToChat}
              onPress={() => router.back()}
              variant="ghost"
              size="md"
              accessibilityLabel={chat.backToChat}
            />

            <PreviewNotice />

            {messages.length === 0 ? (
              <Card>
                <EmptyState title={chat.noMessages} />
              </Card>
            ) : (
              messages.map((message, index) => (
                <View key={message.id} className="gap-2">
                  {index === 0 || messages[index - 1].day !== message.day ? (
                    <AppText variant="label" tone="ink2" className="self-center">
                      {message.day}
                    </AppText>
                  ) : null}
                  <Card
                    tone={message.own ? 'highlight' : 'default'}
                    accessibilityRole="summary"
                  >
                    <View className="flex-row items-center justify-between gap-3">
                      <AppText variant="label" className="flex-1">
                        {message.author}
                      </AppText>
                      <View className="flex-row items-center gap-2">
                        <AppText variant="caption" tone="ink2">
                          {message.time}
                        </AppText>
                        <IconButton
                          icon={
                            <AppText variant="headline" importantForAccessibility="no">
                              ···
                            </AppText>
                          }
                          onPress={() => openMessageActions(message)}
                          accessibilityLabel={chat.messageActionsFor(message.author)}
                        />
                      </View>
                    </View>
                    <AppText>{message.body}</AppText>
                    {reportedIds.includes(message.id) ? (
                      <Chip label={chat.reportedChip} tone="warn" glyph="!" />
                    ) : null}
                  </Card>
                </View>
              ))
            )}

            {blockedMember ? (
              <Card tone="muted">
                <Chip label={chat.blockedChip} tone="warn" glyph="⊘" />
                <AppText variant="label">{chat.blockedTitle}</AppText>
                <AppText variant="label" tone="ink2">
                  {chat.blockedBody} {blockedMember}
                </AppText>
              </Card>
            ) : null}
          </ScrollView>

          <BottomActionBar>
            {readOnlyAnnouncement ? (
              <AppText variant="label" tone="ink2">
                {chat.readOnlyBody}
              </AppText>
            ) : composerBlocked ? (
              <AppText variant="label" tone="ink2">
                {chat.blockedComposer}
              </AppText>
            ) : (
              <>
                <TextField
                  label={chat.messageInputLabel}
                  placeholder={chat.messagePlaceholder}
                  value={draft}
                  onChangeText={setDraft}
                  multiline
                  maxLength={500}
                  accessibilityHint={chat.previewNotice}
                />
                <Button
                  label={chat.sendPreview}
                  onPress={sendMessage}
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
