import { useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttendanceCard } from '@/components/dashboard/AttendanceCard';
import { EventCalendarCard } from '@/components/dashboard/EventCalendarCard';
import { EventProgressCard } from '@/components/dashboard/EventProgressCard';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { dayKey } from '@/lib/format';
import { useEventDays, useGroupProgress } from '@/lib/queries/dashboard';
import { useRebalancePlan } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

/**
 * Manager Dashboard: the selected day's event under the title, the calendar,
 * today's attendance with one tap to reallocate, and task progress for the
 * whole event and each team.
 */
export default function ManagerDashboard() {
  const eventDays = useEventDays();
  const plan = useRebalancePlan();
  const progress = useGroupProgress();
  const [selectedDay, setSelectedDay] = useState(() => dayKey(new Date()));

  const queries = [eventDays, plan, progress];
  const refetchAll = () => queries.forEach((q) => void q.refetch());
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

  const event = eventDays.data?.find((e) => e.date === selectedDay);

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetchAll} tintColor={colors.primary} />}
        >
          <ScreenHeader
            title={strings.dashboard.title}
            subtitle={event ? strings.dashboard.eventTypes[event.type] : strings.dashboard.noEvent}
          />
          <EventCalendarCard eventDays={eventDays.data ?? []} selected={selectedDay} onSelect={setSelectedDay} />
          {plan.data ? <AttendanceCard plan={plan.data} /> : null}
          <EventProgressCard groups={progress.data ?? []} />
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
