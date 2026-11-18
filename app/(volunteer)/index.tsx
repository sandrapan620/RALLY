import { router } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShiftCard } from '@/components/shifts/ShiftCard';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  FolderCard,
  LoadingState,
  PriorityBanner,
  ScreenBackground,
} from '@/components/ui';
import { formatDayLong, formatDayShort, formatTimeRange } from '@/lib/format';
import { useMe, usePoints, useTopAlert } from '@/lib/queries/home';
import { useTodayShift } from '@/lib/queries/shifts';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

/** Volunteer Home: points first (the reason to show up on time), then today's shift. */
export default function VolunteerHome() {
  const s = strings.home;
  const me = useMe();
  const points = usePoints();
  const alert = useTopAlert();
  const shifts = useTodayShift();

  const queries = [me, points, alert, shifts];
  const refetchAll = () => queries.forEach((q) => q.refetch());
  const refreshing = queries.some((q) => q.isRefetching);

  if (queries.some((q) => q.isPending)) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (queries.some((q) => q.isError)) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={refetchAll} retrying={refreshing} />
      </ScreenBackground>
    );
  }

  const { today, next } = shifts;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-6 pb-24 pt-4"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetchAll} tintColor={colors.primary} />}
        >
          <View className="px-4">
            <AppText variant="title1" accessibilityRole="header">
              {s.greeting(me.data?.firstName ?? '')}
            </AppText>
            <AppText variant="label" tone="ink2">
              {formatDayLong(new Date().toISOString())}
            </AppText>
          </View>

          {alert.data ? (
            <PriorityBanner emoji={alert.data.emoji} title={alert.data.title} subtitle={alert.data.subtitle} />
          ) : null}

          {points.data ? (
            <View className="flex-row gap-3 px-4">
              <FolderCard
                tone="points"
                eyebrow={s.points}
                value={String(points.data.balance)}
                label={s.pointsLabel}
                onPress={() => router.push('/points')}
                accessibilityLabel={s.pointsA11y(points.data.balance)}
              />
              <FolderCard
                tone="sage"
                eyebrow={s.streak}
                value={String(points.data.onTimeStreak)}
                label={s.streakLabel(points.data.onTimeStreak)}
                onPress={() => router.push('/points')}
                accessibilityLabel={s.streakA11y(points.data.onTimeStreak)}
              />
            </View>
          ) : null}

          <View className="gap-3 px-4">
            <AppText variant="headline" accessibilityRole="header">
              {s.today}
            </AppText>
            {today ? (
              <ShiftCard shift={today} highlight />
            ) : (
              <Card tone="muted" className="gap-1 p-5">
                <AppText variant="title2">{s.noShift}</AppText>
                {next ? (
                  <AppText tone="ink2" numeric>
                    {s.next(`${formatDayShort(next.startsAt)}, ${formatTimeRange(next.startsAt, next.endsAt)}`)}
                  </AppText>
                ) : null}
              </Card>
            )}
            <Button label={s.allShifts} variant="secondary" size="md" onPress={() => router.push('/schedule')} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
