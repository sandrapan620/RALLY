import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewNotice } from '@/components/PreviewNotice';
import { AppText, Button, Card, Chip, PressableScale, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

const tasks = strings.preview.tasks.taskList;

export default function Screen() {
  const router = useRouter();
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const completedCount = completedIds.length;

  const toggleTask = (id: string) => {
    setCompletedIds((current) =>
      current.includes(id) ? current.filter((completedId) => completedId !== id) : [...current, id],
    );
  };

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {strings.preview.tasks.title}
            </AppText>
            <AppText tone="ink2">{strings.preview.tasks.subtitle}</AppText>
          </View>

          <PreviewNotice />

          <Card tone="highlight">
            <AppText variant="headline">{strings.preview.tasks.progressTitle}</AppText>
            <AppText variant="title2" numeric>
              {strings.preview.tasks.taskCount(completedCount, tasks.length)}
            </AppText>
            <View className="h-2 overflow-hidden rounded-pill bg-surface">
              <View
                className="h-full rounded-pill bg-primary"
                style={{ width: `${(completedCount / tasks.length) * 100}%` }}
              />
            </View>
          </Card>

          <View className="gap-3">
            {tasks.map((task) => {
              const completed = completedIds.includes(task.id);
              return (
                <Card key={task.id}>
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1 gap-1">
                      <AppText variant="headline">{task.title}</AppText>
                      <AppText variant="label" tone="ink2">
                        {task.due}
                      </AppText>
                    </View>
                    <Chip
                      label={completed ? strings.preview.tasks.completed : task.priority}
                      tone={completed ? 'success' : task.priorityTone}
                      glyph={completed ? '✓' : task.priorityTone === 'warn' ? '!' : '•'}
                    />
                  </View>
                  <AppText tone="ink2">{task.description}</AppText>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel={strings.preview.tasks.openTask(task.title)}
                    onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
                    className="min-h-touch justify-center"
                  >
                    <AppText variant="label" className="underline">
                      {strings.preview.tasks.instructions}
                    </AppText>
                  </PressableScale>
                  <Button
                    label={completed ? strings.preview.tasks.undoTask : strings.preview.tasks.completeTask}
                    accessibilityLabel={`${completed ? strings.preview.tasks.undoTask : strings.preview.tasks.completeTask}: ${task.title}`}
                    onPress={() => toggleTask(task.id)}
                    variant={completed ? 'secondary' : 'primary'}
                    size="md"
                    fullWidth
                  />
                </Card>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
