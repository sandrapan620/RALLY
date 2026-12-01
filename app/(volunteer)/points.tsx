import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { PointsCompanion } from '@/components/points/PointsCompanion';
import { AppText, Card, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { formatDayShort } from '@/lib/format';
import { usePoints } from '@/lib/queries/home';
import { usePointsHistory } from '@/lib/queries/points';
import { takePendingPointsCelebration, type PointsCelebration } from '@/lib/pointsCelebration';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.preview.points;

/** Balance (same query as Home) and an earned-only history. No deductions are ever shown. */
export default function PointsScreen() {
  const points = usePoints();
  const history = usePointsHistory();
  const [celebration, setCelebration] = useState<PointsCelebration | null>(null);

  useFocusEffect(useCallback(() => {
    if (!points.data || !history.data) return;
    // Only consume while this tab is visible. Awards earned on another screen
    // remain queued until the volunteer actually comes here.
    const earned = takePendingPointsCelebration();
    if (earned) setCelebration(earned);
  }, [points.data, history.data]));

  useEffect(() => {
    if (!celebration) return;
    const timeout = setTimeout(() => setCelebration(null), celebration.milestone === null ? 2500 : 3800);
    return () => clearTimeout(timeout);
  }, [celebration]);

  if (points.isPending || history.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (points.isError || history.isError) {
    const retry = () => {
      points.refetch();
      history.refetch();
    };
    return (
      <ScreenBackground>
        <ErrorState onRetry={retry} retrying={points.isRefetching || history.isRefetching} />
      </ScreenBackground>
    );
  }

  const refreshing = points.isRefetching || history.isRefetching;
  const refresh = () => {
    points.refetch();
    history.refetch();
  };

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
        >
          <ScreenHeader title={s.title} />

          <PointsCompanion balance={points.data.balance} celebration={celebration} />

          <View className="gap-3">
            <AppText variant="title2">{s.historyTitle}</AppText>
            {history.data.length === 0 ? (
              <EmptyState title={s.emptyTitle} body={s.emptyBody} />
            ) : (
              history.data.map((entry) => (
                <Card key={entry.id} className="flex-row items-center justify-between gap-4">
                  <View className="flex-1 gap-1">
                    <AppText variant="headline">{s.reasons[entry.reason]}</AppText>
                    <AppText variant="label" tone="ink2">
                      {`${entry.detail} · ${formatDayShort(entry.at)}`}
                    </AppText>
                  </View>
                  <View className="rounded-pill bg-pointsSoft px-3 py-2">
                    <AppText variant="headline" numeric>
                      {s.amount(entry.points)}
                    </AppText>
                  </View>
                </Card>
              ))
            )}
          </View>

          <AppText variant="caption" tone="ink2">
            {s.sampleNotice}
          </AppText>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
