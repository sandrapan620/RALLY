import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  EmptyState,
  ErrorState,
  LoadingState,
  PressableScale,
  ScreenBackground,
  TextField,
} from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useEventMembers, useStartDirect } from '@/lib/queries/chat';
import { strings } from '@/lib/strings';

const s = strings.preview.chat;

/** Pick someone at the same event to DM (AGENTS.md: DMs only within an event). */
export function NewChat() {
  const router = useRouter();
  const members = useEventMembers();
  const startDirect = useStartDirect();
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return (members.data ?? []).filter((m) => `${m.name} ${m.detail}`.toLocaleLowerCase().includes(q));
  }, [members.data, query]);

  if (members.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (members.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => members.refetch()} retrying={members.isRefetching} />
      </ScreenBackground>
    );
  }

  const start = (memberId: string) =>
    startDirect.mutate(memberId, {
      onSuccess: (conversationId) =>
        router.replace({ pathname: '/chat/[conversationId]', params: { conversationId } }),
    });

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4" keyboardShouldPersistTaps="handled">
          <AppText tone="ink2">{s.searchHint}</AppText>

          <TextField
            label={s.searchTitle}
            placeholder={s.searchPlaceholder}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="search"
            error={startDirect.isError ? errorMessage(startDirect.error) : undefined}
          />

          {matches.length === 0 ? (
            <EmptyState emoji="🔍" title={s.noPeopleTitle} body={s.noPeopleBody} />
          ) : (
            <View className="gap-2">
              {matches.map((person) => (
                <PressableScale
                  key={person.id}
                  onPress={() => start(person.id)}
                  disabled={startDirect.isPending}
                  accessibilityRole="button"
                  accessibilityLabel={s.personA11y(person.name)}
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
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
