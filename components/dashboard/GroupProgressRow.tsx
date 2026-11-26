import { View } from 'react-native';

import { AppText, Chip } from '@/components/ui';
import type { GroupProgress } from '@/lib/mock/dashboard';
import { isBehind } from '@/lib/queries/dashboard';
import { strings } from '@/lib/strings';

const s = strings.dashboard.progress;

/** One group's task progress: bar, "3 of 5 done", and an overdue chip when behind (PRD M7). */
export function GroupProgressRow({ group }: { group: GroupProgress }) {
  const behind = isBehind(group);
  const pct = group.total === 0 ? 0 : Math.round((group.done / group.total) * 100);

  return (
    <View
      className={`gap-3 rounded-tile bg-surface p-4 ${behind ? 'border-[1.5px] border-warn' : 'border border-line'}`}
      accessible
      accessibilityLabel={s.rowA11y(group.groupName, group.done, group.total, group.overdue)}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <AppText variant="bodyStrong">{group.groupName}</AppText>
          <AppText variant="label" tone="ink2">
            {s.lead(group.leadName)}
          </AppText>
        </View>
        {behind ? (
          <Chip label={s.overdue(group.overdue)} tone="warn" glyph="!" />
        ) : (
          <Chip label={s.onTrack} tone="success" glyph="✓" />
        )}
      </View>
      <View className="h-3 overflow-hidden rounded-pill bg-surface2" importantForAccessibility="no">
        <View className={`h-full rounded-pill ${behind ? 'bg-warn' : 'bg-success'}`} style={{ width: `${pct}%` }} />
      </View>
      <AppText variant="label" tone="ink2" numeric>
        {s.doneOf(group.done, group.total)}
      </AppText>
    </View>
  );
}
