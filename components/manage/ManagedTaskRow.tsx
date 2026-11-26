import { IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Chip, PressableScale } from '@/components/ui';
import { formatTime } from '@/lib/format';
import type { ManagedTask } from '@/lib/mock/manage';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.manage;

type ManagedTaskRowProps = {
  task: ManagedTask;
  /** "Maya" or "Whole group". */
  who: string;
};

/** One task in the lead/manager list: title, due time, who, and done / overdue / high. Tap to edit. */
export function ManagedTaskRow({ task, who }: ManagedTaskRowProps) {
  const due = formatTime(task.dueAt);
  const overdue = !task.completed && task.dueAt < new Date().toISOString();
  const state = task.completed ? s.done : overdue ? s.overdue : s.taskOpen;

  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/manage/task/[id]', params: { id: task.id } })}
      accessibilityRole="button"
      accessibilityLabel={s.taskA11y(task.title, due, who, state)}
      className="min-h-[64px] flex-row items-center gap-3 rounded-tile border border-line bg-surface px-4 py-3"
    >
      <View className="flex-1 gap-1">
        <AppText variant="bodyStrong" tone={task.completed ? 'ink2' : 'ink'} className={task.completed ? 'line-through' : ''}>
          {task.title}
        </AppText>
        <AppText variant="label" tone="ink2" numeric numberOfLines={1}>
          {due} · {who}
        </AppText>
      </View>
      {task.completed ? (
        <Chip label={s.done} tone="success" glyph="✓" />
      ) : overdue ? (
        <Chip label={s.overdue} tone="warn" glyph="!" />
      ) : task.priority === 'high' ? (
        <Chip label={s.priorities.high} tone="warn" glyph="↑" />
      ) : null}
      <IconChevronRight color={colors.ink2} size={22} />
    </PressableScale>
  );
}
