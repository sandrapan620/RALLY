import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { AppText, DayStrip, ErrorState, LoadingState } from '@/components/ui';
import { dayKey, nextDays } from '@/lib/format';
import { useGroups, useManagedShifts } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';
import { ManagedShiftRow } from './ManagedShiftRow';

/** Shifts for the next 7 days (a lead sees their group's, a manager the venue's), one day at a time. */
export function ShiftManageList() {
  const shifts = useManagedShifts();
  const groups = useGroups();
  const [selected, setSelected] = useState(dayKey(new Date()));

  const days = useMemo(
    () => nextDays(7, new Set((shifts.data ?? []).map((s) => dayKey(s.startsAt)))),
    [shifts.data],
  );

  if (shifts.isPending || groups.isPending) return <LoadingState />;
  if (shifts.isError || groups.isError) {
    return (
      <ErrorState
        onRetry={() => {
          void shifts.refetch();
          void groups.refetch();
        }}
        retrying={shifts.isRefetching || groups.isRefetching}
      />
    );
  }

  const groupName = (id: string) => groups.data.find((g) => g.id === id)?.name ?? '';
  const dayShifts = shifts.data.filter((s) => dayKey(s.startsAt) === selected);

  return (
    <View className="gap-3">
      <DayStrip days={days} selectedKey={selected} onSelect={setSelected} />
      {dayShifts.length === 0 ? (
        <AppText tone="ink2" className="py-6 text-center">
          {strings.manage.noShifts}
        </AppText>
      ) : (
        dayShifts.map((shift) => <ManagedShiftRow key={shift.id} shift={shift} groupName={groupName(shift.groupId)} />)
      )}
    </View>
  );
}
