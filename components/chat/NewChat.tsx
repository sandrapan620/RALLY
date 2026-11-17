import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { AppText, Button, PressableScale, ScreenBackground, TextField } from '@/components/ui';
import { strings } from '@/lib/strings';
import { PreviewNotice } from '../PreviewNotice';

const chat = strings.preview.chat;

export function NewChat() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const people = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return chat.groupMembers.filter((person) =>
      `${person.name} ${person.detail}`.toLocaleLowerCase().includes(normalized),
    );
  }, [query]);

  const startConversation = (id: string, name: string) => {
    router.replace({
      pathname: '/chat/[conversationId]',
      params: { conversationId: `dm-${id}`, personId: id, title: name },
    });
  };

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-28 pt-4">
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {chat.searchTitle}
            </AppText>
            <AppText tone="ink2">{chat.searchHint}</AppText>
          </View>
          <Button
            label={chat.backToChat}
            onPress={() => router.back()}
            variant="ghost"
            size="md"
            accessibilityLabel={chat.backToChat}
          />

          <PreviewNotice />

          <TextField
            label={chat.searchTitle}
            placeholder={chat.searchPlaceholder}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="search"
          />

          <View className="gap-2">
            {people.length === 0 ? (
              <View className="rounded-card bg-surface p-4">
                <AppText variant="headline">{chat.noPeopleTitle}</AppText>
                <AppText tone="ink2">{chat.noPeopleBody}</AppText>
              </View>
            ) : (
              people.map((person) => (
                <PressableScale
                  key={person.id}
                  onPress={() => startConversation(person.id, person.name)}
                  accessibilityRole="button"
                  accessibilityLabel={chat.personA11y(person.name)}
                  className="min-h-[72px] flex-row items-center gap-3 rounded-tile bg-surface p-3"
                >
                  <View className="h-12 w-12 items-center justify-center rounded-pill bg-accentSoft">
                    <AppText variant="headline" importantForAccessibility="no">
                      {person.name.slice(0, 1)}
                    </AppText>
                  </View>
                  <View className="flex-1 gap-1">
                    <AppText variant="bodyStrong">{person.name}</AppText>
                    <AppText variant="label" tone="ink2">
                      {person.detail}
                    </AppText>
                  </View>
                  <AppText variant="headline" tone="ink2" importantForAccessibility="no">
                    ›
                  </AppText>
                </PressableScale>
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
