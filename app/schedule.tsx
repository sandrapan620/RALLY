import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShiftCard } from '@/components/shifts/ShiftCard';
import { DayStrip, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { dayKey, weekDays } from '@/lib/format';
import { useMyShifts } from '@/lib/queries/shifts';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

/** My shifts: a week strip, then the selected day's shifts. */
export default function Schedule() {
  const shifts = useMyShifts();
  const [selected, setSelected] = useState(() => dayKey(new Date()));

  const days = useMemo(() => {
    const withShifts = new Set((shifts.data ?? []).map((s) => dayKey(s.startsAt)));
    return weekDays(new Date(), withShifts);
  }, [shifts.data]);

  if (shifts.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (shifts.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => shifts.refetch()} retrying={shifts.isRefetching} />
      </ScreenBackground>
    );
  }

  const dayShifts = shifts.data.filter((s) => dayKey(s.startsAt) === selected);

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right', 'bottom']}>
        <View className="pb-2 pt-3">
          <DayStrip days={days} selectedKey={selected} onSelect={setSelected} />
        </View>
        <ScrollView
          contentContainerClassName="flex-grow gap-3 p-4"
          refreshControl={
            <RefreshControl
              refreshing={shifts.isRefetching}
              onRefresh={() => void shifts.refetch()}
              tintColor={colors.primary}
            />
          }
        >
          {dayShifts.length > 0 ? (
            dayShifts.map((s) => <ShiftCard key={s.id} shift={s} />)
          ) : (
            <EmptyState emoji="🌤️" title={strings.schedule.empty} />
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
