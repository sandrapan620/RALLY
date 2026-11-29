import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  BottomActionBar,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
} from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { LEAD_TEAM_ID } from '@/lib/mock/reallocation';
import { useApproveMoves, useRebalancePlan } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.rebalance;

/** Lead: approve the people moved to their team for today (one tap). Pitch demo. */
export default function ApproveTeammates() {
  const plan = useRebalancePlan();
  const approve = useApproveMoves();

  if (plan.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (plan.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => void plan.refetch()} retrying={plan.isRefetching} />
      </ScreenBackground>
    );
  }

  const incoming = plan.data.moves.filter((m) => m.toTeamId === LEAD_TEAM_ID);
  if (plan.data.status === 'draft' || incoming.length === 0) {
    return (
      <ScreenBackground>
        <EmptyState title={strings.errors.REBALANCE_NOT_SENT} />
      </ScreenBackground>
    );
  }
  const approved = plan.data.status === 'approved';
  const station = incoming[0].toStationName;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 p-6"
          refreshControl={
            <RefreshControl refreshing={plan.isRefetching} onRefresh={() => void plan.refetch()} tintColor={colors.primary} />
          }
        >
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {s.incoming.title(incoming.length)}
            </AppText>
            <AppText>{s.approve.body(station)}</AppText>
          </View>

          {approved ? (
            <Card tone="muted" accessibilityRole="alert">
              <AppText variant="headline">{s.approve.done}</AppText>
            </Card>
          ) : null}

          <View className="gap-2">
            {incoming.map((m) => (
              <View
                key={m.id}
                className="min-h-[56px] flex-row items-center justify-between gap-3 rounded-tile border border-line bg-surface px-4 py-2"
              >
                <View className="flex-1">
                  <AppText variant="bodyStrong">{m.name}</AppText>
                  <AppText variant="label" tone="ink2">
                    {s.approve.from(m.fromTeamName)}
                  </AppText>
                </View>
                {approved ? <Chip label={s.moveStatus.approved} tone="success" glyph="✓" /> : null}
              </View>
            ))}
          </View>
        </ScrollView>

        {!approved ? (
          <BottomActionBar>
            {approve.isError ? (
              <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
                {errorMessage(approve.error)}
              </AppText>
            ) : null}
            <Button
              label={s.approve.button(incoming.length)}
              onPress={() => approve.mutate()}
              loading={approve.isPending}
              fullWidth
            />
          </BottomActionBar>
        ) : null}
      </SafeAreaView>
    </ScreenBackground>
  );
}
