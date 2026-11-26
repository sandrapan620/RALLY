import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Share, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Card, Chip, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useGroups, usePeople, useSetLead } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';

const s = strings.groups;

/** Manager: one group — invite code to share, members, and who leads it (M1). */
export default function GroupDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const groups = useGroups();
  const people = usePeople();
  const setLead = useSetLead();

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

  const group = groups.data.find((g) => g.id === id);
  if (!group) {
    return (
      <ScreenBackground>
        <EmptyState title={strings.manage.notFound} />
      </ScreenBackground>
    );
  }

  const members = people.data.filter((p) => group.memberIds.includes(p.id));
  const share = () => void Share.share({ message: s.shareMessage(group.name, group.inviteCode) });

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right', 'bottom']}>
        <ScrollView contentContainerClassName="gap-5 p-5">
          <AppText variant="title1" accessibilityRole="header">
            {group.name}
          </AppText>

          <Card>
            <AppText variant="label" tone="ink2">
              {s.inviteCode}
            </AppText>
            <AppText variant="title1" numeric selectable>
              {group.inviteCode}
            </AppText>
            <Button label={s.share} variant="secondary" size="md" onPress={share} fullWidth />
          </Card>

          <View className="gap-2">
            <AppText variant="headline">{s.members(members.length)}</AppText>
            {setLead.isError ? (
              <AppText variant="label" tone="ink2">
                {errorMessage(setLead.error)}
              </AppText>
            ) : null}
            {members.length === 0 ? <AppText tone="ink2">{s.noMembers}</AppText> : null}
            {members.map((p) => {
              const isLead = group.leadId === p.id;
              return (
                <View key={p.id} className="min-h-[56px] flex-row items-center gap-3 rounded-tile bg-surface px-4 py-2">
                  <AppText variant="bodyStrong" className="flex-1">
                    {p.name}
                  </AppText>
                  {isLead ? (
                    <Chip label={s.lead} tone="next" glyph="★" />
                  ) : (
                    <Button
                      label={s.makeLead}
                      variant="ghost"
                      size="md"
                      onPress={() => setLead.mutate({ groupId: group.id, personId: p.id })}
                      loading={setLead.isPending && setLead.variables?.personId === p.id}
                      accessibilityLabel={s.makeLeadA11y(p.name)}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
