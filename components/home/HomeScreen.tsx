import { RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CoverOfferCards } from '@/components/replacements/CoverOfferCards';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { PointsBadge } from '@/components/PointsBadge';
import { ShiftCalendar } from '@/components/shifts/ShiftCalendar';
import { ErrorState, LoadingState, PriorityBanner, ScreenBackground } from '@/components/ui';
import { usePoints, useTopAlert } from '@/lib/queries/home';
import { useMyShifts } from '@/lib/queries/shifts';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

/**
 * Home for volunteers and leads (a lead also works shifts; PRD 4.1 shows their
 * points on Home): title and points, the top alert, cover requests, then the calendar.
 */
export function HomeScreen() {
  const alert = useTopAlert();
  const points = usePoints();
  const shifts = useMyShifts();

  const queries = [alert, points, shifts];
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

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetchAll} tintColor={colors.primary} />}
        >
          <ScreenHeader
            title={strings.home.title}
            accessory={points.data ? <PointsBadge balance={points.data.balance} /> : null}
          />

          {alert.data ? (
            <PriorityBanner emoji={alert.data.emoji} title={alert.data.title} subtitle={alert.data.subtitle} />
          ) : null}

          <CoverOfferCards />

          <ShiftCalendar shifts={shifts.data ?? []} />
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
