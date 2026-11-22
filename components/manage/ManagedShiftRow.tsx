import { IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { formatTimeRange } from '@/lib/format';
import type { ManagedShift } from '@/lib/mock/manage';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.manage;

/** One shift in the lead/manager list: time, role, group, people count. Tap to edit. */
export function ManagedShiftRow({ shift, groupName }: { shift: ManagedShift; groupName: string }) {
  const when = formatTimeRange(shift.startsAt, shift.endsAt);
  const n = shift.assigneeIds.length;
  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/manage/shift/[id]', params: { id: shift.id } })}
      accessibilityRole="button"
      accessibilityLabel={s.shiftA11y(shift.roleName, when, groupName, s.assignedA11y(n))}
      className="min-h-[64px] flex-row items-center gap-3 rounded-tile border border-line bg-surface px-4 py-3"
    >
      <View className="flex-1 gap-0.5">
        <AppText variant="bodyStrong" numeric>
          {when}
        </AppText>
        <AppText>{shift.roleName}</AppText>
        <AppText variant="label" tone="ink2" numberOfLines={1}>
          {groupName}
        </AppText>
      </View>
      <AppText variant="label" numeric importantForAccessibility="no">
        {s.assigned(n)}
      </AppText>
      <IconChevronRight color={colors.ink2} size={22} />
    </PressableScale>
  );
}
