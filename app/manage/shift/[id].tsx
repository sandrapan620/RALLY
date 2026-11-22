import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { ChoiceChips } from '@/components/manage/ChoiceChips';
import { FieldLabel } from '@/components/manage/FieldLabel';
import { PersonCheckRow } from '@/components/manage/PersonCheckRow';
import { TimeStepper } from '@/components/manage/TimeStepper';
import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, DayStrip, EmptyState, ErrorState, LoadingState, ScreenBackground, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { atDayMinutes, dayKey, formatTimeRange, minutesOfDay, nextDays } from '@/lib/format';
import { findConflicts, type ManagedGroup, type ManagedShift, type Person } from '@/lib/mock/manage';
import { useAllShifts, useGroups, useManagedShifts, usePeople, useSaveShift } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';

const s = strings.manage;

/**
 * Create or edit a shift (M2). Leads get the same screen limited to their group.
 * People already on an overlapping shift (any group) are flagged and can't be picked;
 * the server checks again on save.
 */
export default function ShiftEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const shifts = useManagedShifts();
  const allShifts = useAllShifts();
  const groups = useGroups();
  const people = usePeople();
  const queries = [shifts, allShifts, groups, people];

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
        <ErrorState onRetry={() => queries.forEach((q) => void q.refetch())} />
      </ScreenBackground>
    );
  }

  const existing = isNew ? null : (shifts.data?.find((x) => x.id === id) ?? null);
  if (!isNew && !existing) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFound} />
      </ScreenBackground>
    );
  }

  return (
    <ShiftForm
      existing={existing}
      groups={groups.data ?? []}
      people={people.data ?? []}
      allShifts={allShifts.data ?? []}
    />
  );
}

type ShiftFormProps = {
  existing: ManagedShift | null;
  groups: ManagedGroup[];
  people: Person[];
  allShifts: ManagedShift[];
};

function ShiftForm({ existing, groups, people, allShifts }: ShiftFormProps) {
  const save = useSaveShift();
  const [roleName, setRoleName] = useState(existing?.roleName ?? '');
  const [groupId, setGroupId] = useState(existing?.groupId ?? groups[0]?.id ?? '');
  const [day, setDay] = useState(existing ? dayKey(existing.startsAt) : dayKey(new Date()));
  const [start, setStart] = useState(existing ? minutesOfDay(existing.startsAt) : 9 * 60);
  const [end, setEnd] = useState(existing ? minutesOfDay(existing.endsAt) : 13 * 60);
  const [assignees, setAssignees] = useState<string[]>(existing?.assigneeIds ?? []);

  const days = useMemo(() => nextDays(7), []);
  const group = groups.find((g) => g.id === groupId);
  const members = people.filter((p) => group?.memberIds.includes(p.id));
  const startsAt = atDayMinutes(day, start);
  const endsAt = atDayMinutes(day, end);

  /** The shift that makes this person busy at the chosen time, if any. */
  const busyWith = (personId: string) => {
    const input = { groupId, roleName, startsAt, endsAt, assigneeIds: [personId] };
    if (findConflicts(allShifts, input, existing?.id ?? null).length === 0) return null;
    return allShifts.find(
      (x) => x.id !== existing?.id && x.assigneeIds.includes(personId) && x.startsAt < endsAt && startsAt < x.endsAt,
    );
  };

  const pickGroup = (next: string) => {
    setGroupId(next);
    const nextMembers = groups.find((g) => g.id === next)?.memberIds ?? [];
    setAssignees((list) => list.filter((pid) => nextMembers.includes(pid)));
  };
  const toggle = (pid: string) =>
    setAssignees((list) => (list.includes(pid) ? list.filter((x) => x !== pid) : [...list, pid]));

  const submit = () =>
    save.mutate(
      { id: existing?.id ?? null, input: { groupId, roleName, startsAt, endsAt, assigneeIds: assignees } },
      { onSuccess: () => router.back() },
    );

  return (
    <StepScreen
      nav="close"
      title={existing ? s.editShift : s.newShift}
      actions={
        <>
          {save.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(save.error)}
            </AppText>
          ) : null}
          <Button
            label={s.save}
            onPress={submit}
            loading={save.isPending}
            disabled={!roleName.trim() || end <= start}
            fullWidth
          />
        </>
      }
    >
      <TextField label={s.role} placeholder={s.rolePlaceholder} value={roleName} onChangeText={setRoleName} />

      {groups.length > 1 ? (
        <FieldLabel label={s.group}>
          <ChoiceChips options={groups.map((g) => ({ value: g.id, label: g.name }))} value={groupId} onChange={pickGroup} />
        </FieldLabel>
      ) : null}

      <FieldLabel label={s.day}>
        <DayStrip days={days} selectedKey={day} onSelect={setDay} />
      </FieldLabel>

      <View className="flex-row gap-3">
        <TimeStepper label={s.start} value={start} onChange={setStart} />
        <TimeStepper label={s.end} value={end} onChange={setEnd} />
      </View>
      {end <= start ? (
        <AppText variant="label" tone="ink2">
          {strings.errors.SHIFT_TIMES_INVALID}
        </AppText>
      ) : null}

      <FieldLabel label={s.people}>
        <View className="gap-2">
          {members.map((p) => {
            const busy = busyWith(p.id);
            return (
              <PersonCheckRow
                key={p.id}
                name={p.name}
                selected={assignees.includes(p.id)}
                onToggle={() => toggle(p.id)}
                blockedReason={busy ? s.busy(formatTimeRange(busy.startsAt, busy.endsAt)) : undefined}
              />
            );
          })}
        </View>
      </FieldLabel>
    </StepScreen>
  );
}
