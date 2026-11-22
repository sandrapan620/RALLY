import { View } from 'react-native';

import { AppText, ErrorState, LoadingState } from '@/components/ui';
import { useManagedTasks, usePeople } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';
import { ManagedTaskRow } from './ManagedTaskRow';

/** Tasks a lead (their group) or manager (the venue) can edit. Open first, soonest due first. */
export function TaskManageList() {
  const tasks = useManagedTasks();
  const people = usePeople();

  if (tasks.isPending || people.isPending) return <LoadingState />;
  if (tasks.isError || people.isError) {
    return (
      <ErrorState
        onRetry={() => {
          void tasks.refetch();
          void people.refetch();
        }}
        retrying={tasks.isRefetching || people.isRefetching}
      />
    );
  }

  const who = (assigneeId: string | null) =>
    assigneeId ? (people.data.find((p) => p.id === assigneeId)?.name ?? '') : strings.manage.wholeGroup;

  if (tasks.data.length === 0) {
    return (
      <AppText tone="ink2" className="py-6 text-center">
        {strings.manage.noTasks}
      </AppText>
    );
  }

  return (
    <View className="gap-2">
      {tasks.data.map((task) => (
        <ManagedTaskRow key={task.id} task={task} who={who(task.assigneeId)} />
      ))}
    </View>
  );
}
