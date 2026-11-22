import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';

import { ChoiceChips } from '@/components/manage/ChoiceChips';
import { FieldLabel } from '@/components/manage/FieldLabel';
import { TimeStepper } from '@/components/manage/TimeStepper';
import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, DayStrip, EmptyState, ErrorState, LoadingState, ScreenBackground, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { atDayMinutes, dayKey, minutesOfDay, nextDays } from '@/lib/format';
import type { TaskPriority } from '@/lib/mock/api';
import type { ManagedGroup, ManagedTask, Person } from '@/lib/mock/manage';
import { useGroups, useManagedTasks, usePeople, useSaveTask } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';

const s = strings.manage;
const WHOLE_GROUP = 'group';

/** Create or edit a task (M3–M4): title, steps, priority, due, and a person or the whole group. */
export default function TaskEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const tasks = useManagedTasks();
  const groups = useGroups();
  const people = usePeople();
  const queries = [tasks, groups, people];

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

  const existing = isNew ? null : (tasks.data?.find((t) => t.id === id) ?? null);
  if (!isNew && !existing) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFound} />
      </ScreenBackground>
    );
  }

  return <TaskForm existing={existing} groups={groups.data ?? []} people={people.data ?? []} />;
}

type TaskFormProps = { existing: ManagedTask | null; groups: ManagedGroup[]; people: Person[] };

/** Next full hour, for a new task's default due time. */
function nextHour(): number {
  return Math.min(23 * 60, (new Date().getHours() + 1) * 60);
}

function TaskForm({ existing, groups, people }: TaskFormProps) {
  const save = useSaveTask();
  const [title, setTitle] = useState(existing?.title ?? '');
  const [steps, setSteps] = useState(existing?.instructions.join('\n') ?? '');
  const [priority, setPriority] = useState<TaskPriority>(existing?.priority ?? 'normal');
  const [groupId, setGroupId] = useState(existing?.groupId ?? groups[0]?.id ?? '');
  const [assignee, setAssignee] = useState(existing?.assigneeId ?? WHOLE_GROUP);
  const [day, setDay] = useState(existing ? dayKey(existing.dueAt) : dayKey(new Date()));
  const [due, setDue] = useState(existing ? minutesOfDay(existing.dueAt) : nextHour());

  const days = useMemo(() => nextDays(7), []);
  const members = people.filter((p) => groups.find((g) => g.id === groupId)?.memberIds.includes(p.id));

  const pickGroup = (next: string) => {
    setGroupId(next);
    setAssignee(WHOLE_GROUP);
  };

  const submit = () =>
    save.mutate(
      {
        id: existing?.id ?? null,
        input: {
          groupId,
          title,
          instructions: steps.split('\n'),
          priority,
          dueAt: atDayMinutes(day, due),
          assigneeId: assignee === WHOLE_GROUP ? null : assignee,
        },
      },
      { onSuccess: () => router.back() },
    );

  return (
    <StepScreen
      nav="close"
      title={existing ? s.editTask : s.newTask}
      actions={
        <>
          {save.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(save.error)}
            </AppText>
          ) : null}
          <Button label={s.save} onPress={submit} loading={save.isPending} disabled={!title.trim()} fullWidth />
        </>
      }
    >
      <TextField label={s.title} placeholder={s.titlePlaceholder} value={title} onChangeText={setTitle} />
      <TextField
        label={s.steps}
        placeholder={s.stepsPlaceholder}
        value={steps}
        onChangeText={setSteps}
        multiline
        textAlignVertical="top"
      />

      <FieldLabel label={s.priority}>
        <ChoiceChips<TaskPriority>
          options={[
            { value: 'normal', label: s.priorities.normal },
            { value: 'high', label: s.priorities.high },
          ]}
          value={priority}
          onChange={setPriority}
        />
      </FieldLabel>

      <FieldLabel label={s.due}>
        <DayStrip days={days} selectedKey={day} onSelect={setDay} />
      </FieldLabel>
      <TimeStepper label={s.due} value={due} onChange={setDue} />

      {groups.length > 1 ? (
        <FieldLabel label={s.group}>
          <ChoiceChips options={groups.map((g) => ({ value: g.id, label: g.name }))} value={groupId} onChange={pickGroup} />
        </FieldLabel>
      ) : null}

      <FieldLabel label={s.assignTo}>
        <ChoiceChips
          options={[{ value: WHOLE_GROUP, label: s.wholeGroup }, ...members.map((p) => ({ value: p.id, label: p.name }))]}
          value={assignee}
          onChange={setAssignee}
        />
      </FieldLabel>
    </StepScreen>
  );
}
