import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { StatTile } from '@/components/dashboard/StatTile';
import { ForecastCard } from '@/components/rebalance/ForecastCard';
import { MoveRow } from '@/components/rebalance/MoveRow';
import { AppText, BottomActionBar, Button, Card, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useRebalancePlan, useSendToLeads } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.rebalance;

/**
 * Manager: the day-of rebalance after the T−15 check-in. It compares uncovered
 * critical hours for no moves vs RALLY vs perfect foresight, lists the moves and
 * why each was picked, and shows the station forecast. Simulated data (pitch demo).
 */
export default function RebalanceScreen() {
  const plan = useRebalancePlan();
  const send = useSendToLeads();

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

  const p = plan.data;
  const names = new Map(p.forecast.map((f) => [f.teamId, f.teamName]));
  const teamName = (id: string) => names.get(id) ?? '';

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 p-6"
          refreshControl={
            <RefreshControl refreshing={plan.isRefetching} onRefresh={() => void plan.refetch()} tintColor={colors.primary} />
          }
        >
          <View className="gap-3">
            <SectionHeader title={s.tilesTitle} />
            <View className="flex-row gap-2">
              <StatTile label={s.tiles.static} value={p.staticHours} detail={s.tileDetail.static} glyph="✕" tone="warn" />
              <StatTile label={s.tiles.rally} value={p.adaptiveHours} detail={s.tileDetail.rally} glyph="✓" tone="success" />
              <StatTile
                label={s.tiles.foresight}
                value={p.foresightHours}
                detail={s.tileDetail.foresight}
                glyph="◎"
                tone="neutral"
              />
            </View>
            <AppText variant="headline">{s.gapClosed(Math.round(p.gapClosed * 100))}</AppText>
          </View>

          <View className="gap-2">
            <SectionHeader title={s.movesTitle} count={p.moves.length} />
            {p.moves.map((move) => (
              <MoveRow key={move.id} move={move} teamName={teamName} />
            ))}
          </View>

          {p.deferred.length > 0 ? (
            <Card tone="muted">
              <AppText variant="headline" accessibilityRole="header">
                {s.deferredTitle}
              </AppText>
              {p.deferred.map((d) => (
                <AppText key={d.stationName} variant="label" tone="ink2">
                  {s.deferredRow(d.stationName, d.teamName, d.posts)}
                </AppText>
              ))}
            </Card>
          ) : null}

          <ForecastCard plan={p} />
        </ScrollView>

        {p.status === 'draft' ? (
          <BottomActionBar>
            {send.isError ? (
              <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
                {errorMessage(send.error)}
              </AppText>
            ) : null}
            <Button label={s.send(p.moves.length)} onPress={() => send.mutate()} loading={send.isPending} fullWidth />
          </BottomActionBar>
        ) : null}
      </SafeAreaView>
    </ScreenBackground>
  );
}
