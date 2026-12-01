import { useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskCompleteButton } from '@/components/tasks/TaskCompleteButton';
import { TaskAwardFeedback } from '@/components/tasks/TaskAwardFeedback';
import {
  AppText,
  BottomActionBar,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
} from '@/components/ui';
import { formatTime } from '@/lib/format';
import { useTask } from '@/lib/queries/tasks';
import { strings } from '@/lib/strings';

const s = strings.preview.tasks;

/** Task details: instructions and the complete button, sharing state with the Tasks tab. */
export default function TaskDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = useTask(id);

  if (task.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (task.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => task.refetch()} retrying={task.isRefetching} />
      </ScreenBackground>
    );
  }
  if (!task.data) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFoundTitle} body={s.notFoundBody} />
      </ScreenBackground>
    );
  }

  const data = task.data;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 p-6">
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {data.title}
            </AppText>
            <View className="flex-row flex-wrap items-center gap-2">
              <Chip label={s.due(formatTime(data.dueAt))} tone="neutral" glyph="◷" />
              {data.completed ? (
                <Chip label={s.completed} tone="success" glyph="✓" />
              ) : (
                <Chip
                  label={s.priority[data.priority]}
                  tone={data.priority === 'high' ? 'warn' : 'neutral'}
                  glyph={data.priority === 'high' ? '!' : '•'}
                />
              )}
            </View>
          </View>

          <Card>
            <AppText variant="headline">{s.instructions}</AppText>
            <AppText>{data.description}</AppText>
            <View className="gap-4 pt-2">
              {data.instructions.map((instruction, index) => (
                <View key={instruction} className="flex-row items-start gap-3">
                  <View className="h-8 w-8 items-center justify-center rounded-pill bg-accentSoft">
                    <AppText variant="label" numeric>
                      {index + 1}
                    </AppText>
                  </View>
                  <AppText className="flex-1">{instruction}</AppText>
                </View>
              ))}
            </View>
          </Card>
        </ScrollView>
        <BottomActionBar>
          <TaskCompleteButton task={data} />
        </BottomActionBar>
        <TaskAwardFeedback />
      </SafeAreaView>
    </ScreenBackground>
  );
}
