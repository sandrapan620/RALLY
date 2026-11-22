import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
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
import { formatDayLong, formatTimeRange, isToday } from '@/lib/format';
import { useShift } from '@/lib/queries/shifts';
import { strings } from '@/lib/strings';

/** Shift details: when, where, who. "Can't make it" starts the replacement flow. */
export default function ShiftDetails() {
  const s = strings.shift;
  const { id } = useLocalSearchParams<{ id: string }>();
  const shift = useShift(id);

  if (shift.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (shift.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => shift.refetch()} retrying={shift.isRefetching} />
      </ScreenBackground>
    );
  }
  if (!shift.data) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFound} />
      </ScreenBackground>
    );
  }

  const data = shift.data;
  const today = isToday(data.startsAt) && !data.dropped;
  const openDrop = () => router.push({ pathname: '/cant-make-it/[id]', params: { id: data.id } });

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 p-6">
          <View className="gap-2">
            {data.dropped ? (
              <Chip tone="warn" glyph="◌" label={s.findingCover} />
            ) : today ? (
              <Chip tone="next" glyph="●" label={s.today} />
            ) : (
              <Chip tone="neutral" glyph="○" label={s.upcoming} />
            )}
            <AppText variant="label" tone="ink2">
              {formatDayLong(data.startsAt)}
            </AppText>
            <AppText variant="title1" numeric accessibilityRole="header">
              {formatTimeRange(data.startsAt, data.endsAt)}
            </AppText>
          </View>

          {today ? <Chip tone="points" glyph="★" label={strings.home.onTimeBonus(data.onTimeBonus)} /> : null}

          {data.dropped ? (
            <Card tone="muted">
              <AppText variant="headline">{s.droppedTitle}</AppText>
              <AppText>{s.droppedBody}</AppText>
            </Card>
          ) : null}

          <Card className="gap-4 p-5">
            <Row label={s.role} value={data.roleName} />
            <Row label={s.venue} value={data.venueName} />
            <Row label={s.group} value={data.groupName} />
            <Row label={s.lead} value={data.leadName} />
          </Card>
        </ScrollView>
        {data.dropped ? null : (
          <BottomActionBar>
            {today ? (
              <>
                <Button label={strings.home.checkIn} onPress={() => router.push('/check-in')} fullWidth />
                <View className="items-center">
                  <Button label={s.cantMakeIt} variant="ghost" size="md" onPress={openDrop} />
                </View>
              </>
            ) : (
              <Button label={s.cantMakeIt} variant="secondary" onPress={openDrop} fullWidth />
            )}
          </BottomActionBar>
        )}
      </SafeAreaView>
    </ScreenBackground>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="label" tone="ink2">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}
