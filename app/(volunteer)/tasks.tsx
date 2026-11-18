import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskCompleteButton } from '@/components/tasks/TaskCompleteButton';
import {
  AppText,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  PressableScale,
  ScreenBackground,
} from '@/components/ui';
import { formatTime } from '@/lib/format';
import { useMyTasks } from '@/lib/queries/tasks';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.preview.tasks;

export default function TasksScreen() {
  const router = useRouter();
  const tasks = useMyTasks();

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

  const list = tasks.data;
  const completedCount = list.filter((t) => t.completed).length;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 px-5 pb-24 pt-4"
          refreshControl={
            <RefreshControl refreshing={tasks.isRefetching} onRefresh={() => void tasks.refetch()} tintColor={colors.primary} />
          }
        >
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {s.title}
            </AppText>
            <AppText tone="ink2">{s.subtitle}</AppText>
          </View>

          {list.length === 0 ? (
            <EmptyState emoji="✅" title={s.emptyTitle} body={s.emptyBody} />
          ) : (
            <>
              <Card tone="highlight">
                <AppText variant="headline">{s.progressTitle}</AppText>
                <AppText variant="title2" numeric>
                  {s.taskCount(completedCount, list.length)}
                </AppText>
                <View className="h-2 overflow-hidden rounded-pill bg-surface">
                  <View
                    className="h-full rounded-pill bg-primary"
                    style={{ width: `${(completedCount / list.length) * 100}%` }}
                  />
                </View>
              </Card>

              <View className="gap-3">
                {list.map((task) => (
                  <Card key={task.id}>
                    <View className="flex-row items-start justify-between gap-3">
                      <View className="flex-1 gap-1">
                        <AppText variant="headline">{task.title}</AppText>
                        <AppText variant="label" tone="ink2">
                          {s.due(formatTime(task.dueAt))}
                        </AppText>
                      </View>
                      <Chip
                        label={task.completed ? s.completed : s.priority[task.priority]}
                        tone={task.completed ? 'success' : task.priority === 'high' ? 'warn' : 'neutral'}
                        glyph={task.completed ? '✓' : task.priority === 'high' ? '!' : '•'}
                      />
                    </View>
                    <AppText tone="ink2">{task.description}</AppText>
                    <PressableScale
                      accessibilityRole="button"
                      accessibilityLabel={s.openTask(task.title)}
                      onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
                      className="min-h-touch justify-center"
                    >
                      <AppText variant="label" className="underline">
                        {s.instructions}
                      </AppText>
                    </PressableScale>
                    <TaskCompleteButton task={task} size="md" />
                  </Card>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
