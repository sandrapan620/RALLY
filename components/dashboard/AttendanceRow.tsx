import { View } from 'react-native';

import { AppText, Chip, type ChipTone } from '@/components/ui';
import { formatTimeAgo, formatTimeRange } from '@/lib/format';
import type { AttendanceRow as Row, AttendanceStatus } from '@/lib/mock/dashboard';
import { strings } from '@/lib/strings';

const s = strings.dashboard.attendance;

/** Amber, not red: red is reserved for incidents. Each status also has its own glyph. */
const look: Record<AttendanceStatus, { tone: ChipTone; glyph: string }> = {
  no_show: { tone: 'warn', glyph: '✕' },
  late: { tone: 'warn', glyph: '◷' },
  due: { tone: 'neutral', glyph: '○' },
  on_site: { tone: 'success', glyph: '✓' },
  later: { tone: 'neutral', glyph: '–' },
  done: { tone: 'neutral', glyph: '✓' },
};

function whenLine(row: Row): string {
  if (row.status === 'late') return s.startedAgo(formatTimeAgo(row.startsAt));
  if (row.status === 'no_show') return s.endedAgo(formatTimeAgo(row.endsAt));
  return formatTimeRange(row.startsAt, row.endsAt);
}

/** One volunteer on today's attendance list (manager only). */
export function AttendanceRow({ row }: { row: Row }) {
  const status = s.status[row.status];
  const when = whenLine(row);

  return (
    <View
      className="min-h-[64px] flex-row items-center gap-3 rounded-tile border border-line bg-surface px-4 py-3"
      accessible
      accessibilityLabel={s.rowA11y(row.name, status, row.roleName, row.groupName, when)}
    >
      <View className="flex-1 gap-0.5">
        <AppText variant="bodyStrong">{row.name}</AppText>
        <AppText variant="label" tone="ink2" numberOfLines={1}>
          {row.roleName} · {row.groupName}
        </AppText>
        <AppText variant="label" tone="ink2" numeric>
          {when}
        </AppText>
      </View>
      <View className="items-end gap-1">
        <Chip label={status} tone={look[row.status].tone} glyph={look[row.status].glyph} />
        {row.checkedInLate && row.status === 'on_site' ? (
          <AppText variant="caption" tone="ink2">
            {s.checkedInLate}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}
