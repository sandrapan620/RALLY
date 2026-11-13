import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Chip, PressableScale } from '@/components/ui';
import { formatDayShort, formatTimeRange, isToday } from '@/lib/format';
import type { Shift } from '@/lib/mock/api';
import { strings } from '@/lib/strings';
import { shadow } from '@/lib/theme';

type ShiftCardProps = {
  shift: Shift;
  /** Today's shift: peach highlight, on-time bonus and a Check in button. */
  highlight?: boolean;
};

/** One shift: time, role, venue. Tapping opens shift details. */
export function ShiftCard({ shift, highlight = false }: ShiftCardProps) {
  const time = formatTimeRange(shift.startsAt, shift.endsAt);
  const when = isToday(shift.startsAt) ? time : `${formatDayShort(shift.startsAt)}, ${time}`;

  return (
    <View
      className={`gap-3 rounded-card p-4 ${highlight ? 'bg-peachTint' : 'bg-surface'}`}
      style={{ boxShadow: shadow.card }}
    >
      <PressableScale
        onPress={() => router.push({ pathname: '/shift/[id]', params: { id: shift.id } })}
        accessibilityRole="button"
        accessibilityLabel={strings.shift.open(shift.roleName, when)}
        className="gap-1"
      >
        <AppText variant={highlight ? 'title2' : 'headline'} numeric>
          {when}
        </AppText>
        <AppText variant="bodyStrong">{shift.roleName}</AppText>
        <AppText tone="ink2">{shift.venueName}</AppText>
      </PressableScale>
      {highlight ? (
        <View className="flex-row items-center justify-between gap-3">
          <Chip tone="points" glyph="★" label={strings.home.onTimeBonus(shift.onTimeBonus)} />
          <Button label={strings.home.checkIn} size="md" onPress={() => router.push('/check-in')} />
        </View>
      ) : null}
    </View>
  );
}
