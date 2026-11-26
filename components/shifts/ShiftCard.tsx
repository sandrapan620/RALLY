import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Chip, PressableScale } from '@/components/ui';
import { formatDayShort, formatTimeRange, isToday } from '@/lib/format';
import type { Shift } from '@/lib/mock/api';
import { strings } from '@/lib/strings';
import { shadow } from '@/lib/theme';

type ShiftCardProps = {
  shift: Shift;
};

/**
 * One shift on the Home calendar: time, role, venue. The calendar already shows
 * the date, so the card doesn't. Today's shift also gets a Check in button.
 */
export function ShiftCard({ shift }: ShiftCardProps) {
  const time = formatTimeRange(shift.startsAt, shift.endsAt);
  const today = isToday(shift.startsAt);
  // Screen readers still hear the date, since they don't see the calendar's selection.
  const a11yWhen = `${formatDayShort(shift.startsAt)}, ${time}`;

  return (
    <View className="gap-3 rounded-card bg-surface p-4" style={{ boxShadow: shadow.card }}>
      <PressableScale
        onPress={() => router.push({ pathname: '/shift/[id]', params: { id: shift.id } })}
        accessibilityRole="button"
        accessibilityLabel={strings.shift.open(shift.roleName, a11yWhen)}
        className="gap-1"
      >
        <AppText variant="headline" numeric>
          {time}
        </AppText>
        <AppText variant="bodyStrong">{shift.roleName}</AppText>
        <AppText tone="ink2">{shift.venueName}</AppText>
      </PressableScale>
      {shift.dropped ? (
        <Chip tone="warn" glyph="◌" label={strings.shift.findingCover} />
      ) : today ? (
        <View className="flex-row justify-end">
          <Button label={strings.home.checkIn} size="md" onPress={() => router.push('/check-in')} />
        </View>
      ) : null}
    </View>
  );
}
