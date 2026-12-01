import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { ForecastCard } from '@/components/rebalance/ForecastCard';
import { MoveFlow } from '@/components/rebalance/MoveFlow';
import { MoveRow } from '@/components/rebalance/MoveRow';
import { StationsFilledCard } from '@/components/rebalance/StationsFilledCard';
import { AppText, BottomActionBar, Button, Card, Chip, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useRebalancePlan, useSendToLeads } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.rebalance;

/**
 * Manager: the day-of rebalance after the T−15 check-in. Critical stations
 * filled before vs after, the proposed moves as a flow and a list, the flex
 * tasks paused, and the station forecast. Simulated data (pitch demo).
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
  const lead = p.moves[0]?.toLeadName ?? '';

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 p-6"
          refreshControl={
            <RefreshControl refreshing={plan.isRefetching} onRefresh={() => void plan.refetch()} tintColor={colors.primary} />
          }
        >
          <StationsFilledCard plan={p} />

          {p.moves.length > 0 ? (
            <Card className="gap-3">
              <View className="flex-row items-center justify-between gap-3">
                <SectionHeader title={s.movesTitle} />
                {p.status === 'sent' ? <Chip label={s.moveStatus.waiting(lead)} tone="warn" glyph="◷" /> : null}
                {p.status === 'approved' ? <Chip label={s.moveStatus.approved} tone="success" glyph="✓" /> : null}
              </View>
              <MoveFlow moves={p.moves} />
              <View>
                {p.moves.map((move) => (
                  <MoveRow key={move.id} move={move} />
                ))}
              </View>
            </Card>
          ) : null}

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
