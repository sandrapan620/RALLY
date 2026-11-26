import { IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BottomActionBar, Button, EmptyState, ErrorState, LoadingState, PressableScale, ScreenBackground } from '@/components/ui';
import { useGroups, usePeople } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.groups;

/** Manager: every group at the venue (M1). */
export default function Groups() {
  const groups = useGroups();
  const people = usePeople();

  if (groups.isPending || people.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (groups.isError || people.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => void groups.refetch()} retrying={groups.isRefetching} />
      </ScreenBackground>
    );
  }

  const nameOf = (id: string | null) => (id ? (people.data.find((p) => p.id === id)?.name ?? '') : s.noLead);

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView
          contentContainerClassName="flex-grow gap-2 p-5"
          refreshControl={
            <RefreshControl refreshing={groups.isRefetching} onRefresh={() => void groups.refetch()} tintColor={colors.primary} />
          }
        >
          {groups.data.length === 0 ? <EmptyState title={s.noMembers} /> : null}
          {groups.data.map((g) => {
            const members = s.members(g.memberIds.length);
            const lead = nameOf(g.leadId);
            return (
              <PressableScale
                key={g.id}
                onPress={() => router.push({ pathname: '/manage/groups/[id]', params: { id: g.id } })}
                accessibilityRole="button"
                accessibilityLabel={s.rowA11y(g.name, members, lead)}
                className="min-h-[64px] flex-row items-center gap-3 rounded-tile bg-surface px-4 py-3"
              >
                <View className="flex-1 gap-0.5">
                  <AppText variant="bodyStrong">{g.name}</AppText>
                  <AppText variant="label" tone="ink2">
                    {members} · {lead}
                  </AppText>
                </View>
                <IconChevronRight color={colors.ink2} size={22} />
              </PressableScale>
            );
          })}
        </ScrollView>
        <BottomActionBar>
          <Button label={s.new} onPress={() => router.push('/manage/groups/new')} fullWidth />
        </BottomActionBar>
      </SafeAreaView>
    </ScreenBackground>
  );
}
