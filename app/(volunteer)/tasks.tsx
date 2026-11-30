import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { TaskRow } from '@/components/tasks/TaskRow';
import { TaskAwardFeedback } from '@/components/tasks/TaskAwardFeedback';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui';
import { formatFullDate } from '@/lib/format';
import { useMyTasks } from '@/lib/queries/tasks';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.preview.tasks;

type Filter = 'all' | 'todo' | 'done';
const filters: SegmentedOption<Filter>[] = [
  { value: 'all', label: s.filters.all },
  { value: 'todo', label: s.filters.todo },
  { value: 'done', label: s.filters.done },
];

/** My tasks: today's date, All / To do / Done, then one row per task. */
export default function TasksScreen() {
  const tasks = useMyTasks();
  const [filter, setFilter] = useState<Filter>('all');

  if (tasks.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (tasks.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => tasks.refetch()} retrying={tasks.isRefetching} />
      </ScreenBackground>
    );
  }

  const shown = tasks.data.filter((t) => (filter === 'all' ? true : filter === 'done' ? t.completed : !t.completed));
  const empty = tasks.data.length === 0 ? s.empty.all : s.empty[filter];

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={
            <RefreshControl refreshing={tasks.isRefetching} onRefresh={() => void tasks.refetch()} tintColor={colors.primary} />
          }
        >
          <ScreenHeader title={s.title} subtitle={formatFullDate(new Date())} />

          <SegmentedControl options={filters} value={filter} onChange={setFilter} />

          {shown.length === 0 ? (
            <EmptyState title={empty.title} body={empty.body} />
          ) : (
            <View className="gap-3">
              {shown.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </View>
          )}
        </ScrollView>
        <TaskAwardFeedback />
      </SafeAreaView>
    </ScreenBackground>
  );
}
