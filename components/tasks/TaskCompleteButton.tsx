import { View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import type { Task } from '@/lib/mock/api';
import { useSetTaskCompleted } from '@/lib/queries/tasks';
import { newRequestId } from '@/lib/requestId';
import { strings } from '@/lib/strings';

const s = strings.preview.tasks;

type TaskCompleteButtonProps = {
  task: Task;
  size?: 'md' | 'lg';
};

/**
 * Tick / untick a task. Updates optimistically; if the save fails the tick rolls
 * back and a visible retry resends the same request_id.
 */
export function TaskCompleteButton({ task, size = 'lg' }: TaskCompleteButtonProps) {
  const mutation = useSetTaskCompleted();
  const failed = mutation.isError;

  return (
    <View className="gap-2">
      <Button
        label={task.completed ? s.undoTask : s.completeTask}
        accessibilityLabel={task.completed ? s.undoTaskA11y(task.title) : s.completeTaskA11y(task.title)}
        onPress={() => mutation.mutate({ id: task.id, completed: !task.completed, requestId: newRequestId() })}
        variant={task.completed ? 'secondary' : 'primary'}
        size={size}
        fullWidth
      />
      {failed && mutation.variables ? (
        <View className="flex-row items-center justify-between gap-3" accessibilityLiveRegion="polite">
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
