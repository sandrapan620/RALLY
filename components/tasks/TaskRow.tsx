import { IconCircle, IconCircleCheckFilled, IconClock } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';

import { PointsStar } from '@/components/PointsStar';
import { AppText, Button, PressableScale } from '@/components/ui';
import { formatTime } from '@/lib/format';
import type { Task } from '@/lib/mock/api';
import { useSetTaskCompleted } from '@/lib/queries/tasks';
import { newRequestId } from '@/lib/requestId';
import { strings } from '@/lib/strings';
import { colors, shadow } from '@/lib/theme';

const s = strings.preview.tasks;

type TaskRowProps = {
  task: Task;
};

/**
 * One task: a check circle on the left, title and due time, and the points it's
 * worth in a yellow star on the right (yellow = points; the number carries the
 * meaning, since yellow on white is too faint for an outline). Ticking is
 * optimistic, with a visible retry on failure.
 */
export function TaskRow({ task }: TaskRowProps) {
  const mutation = useSetTaskCompleted();
  const done = task.completed;
  const toggle = () => mutation.mutate({ id: task.id, completed: !done, requestId: newRequestId() });

  return (
    <View className="gap-2 rounded-tile border border-line bg-surface px-2 py-2" style={{ boxShadow: shadow.card }}>
      <View className="flex-row items-center">
        <PressableScale
          onPress={toggle}
          accessibilityRole="checkbox"
          accessibilityLabel={done ? s.undoTaskA11y(task.title) : s.completeTaskA11y(task.title)}
          accessibilityState={{ checked: done }}
          className="min-h-touch min-w-touch items-center justify-center"
        >
          {done ? (
            <IconCircleCheckFilled color={colors.success} size={30} />
          ) : (
            <IconCircle color={colors.ink2} size={30} strokeWidth={1.5} />
          )}
        </PressableScale>

        <PressableScale
          onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
          accessibilityRole="button"
          accessibilityLabel={s.openTaskA11y(task.title, formatTime(task.dueAt), task.points, done)}
          wrapperStyle={{ flex: 1 }}
          className="min-h-touch flex-row items-center gap-3 py-2 pl-2 pr-2"
        >
          <View className="flex-1 gap-1">
            <AppText variant="bodyStrong" tone={done ? 'ink2' : 'ink'} className={done ? 'line-through' : ''}>
              {task.title}
            </AppText>
            <View className="flex-row items-center gap-1.5">
              <IconClock color={colors.ink2} size={16} strokeWidth={1.75} />
              <AppText variant="label" tone="ink2" numeric>
                {formatTime(task.dueAt)}
              </AppText>
            </View>
          </View>

          <PointsStar points={task.points} />
        </PressableScale>
      </View>

      {mutation.isError && mutation.variables ? (
        <View className="flex-row items-center justify-between gap-3 px-2" accessibilityLiveRegion="polite">
          <AppText variant="label" className="flex-1">
            {s.saveFailed}
          </AppText>
          <Button
            label={strings.ui.retry}
            onPress={() => mutation.variables && mutation.mutate(mutation.variables)}
            variant="ghost"
            size="md"
          />
        </View>
      ) : null}
    </View>
  );
}
