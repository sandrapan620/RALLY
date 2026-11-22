import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import { formatDayLong, formatTimeRange } from '@/lib/format';
import type { ShiftSummary } from '@/lib/mock/replacements';
import { strings } from '@/lib/strings';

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

/**
 * The exact shift being covered: day, time, role, venue, group, lead
 * (PRD V3: "a replacement request shows the exact shift before accepting").
 */
export function ShiftSummaryCard({ shift }: { shift: ShiftSummary }) {
  const s = strings.shift;
  return (
    <Card className="gap-4 p-5">
      <View className="gap-1">
        <AppText variant="label" tone="ink2">
          {formatDayLong(shift.startsAt)}
        </AppText>
        <AppText variant="title2" numeric>
          {formatTimeRange(shift.startsAt, shift.endsAt)}
        </AppText>
      </View>
      <Row label={s.role} value={shift.roleName} />
      <Row label={s.venue} value={shift.venueName} />
      <Row label={s.group} value={shift.groupName} />
      <Row label={s.lead} value={shift.leadName} />
    </Card>
  );
}
