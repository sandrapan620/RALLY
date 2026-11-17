import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewNotice } from '@/components/PreviewNotice';
import { AppText, BottomActionBar, Button, Card, Chip, ErrorState, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = strings.preview.tasks.taskList.find((item) => item.id === id);
  const [completed, setCompleted] = useState(false);

  if (!task) {
    return (
      <ScreenBackground>
        <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
          <ErrorState
            title={strings.preview.tasks.unknownTaskTitle}
            body={strings.preview.tasks.unknownTaskBody}
          />
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {task.title}
            </AppText>
            <View className="flex-row items-center gap-2">
              <Chip label={task.due} tone="neutral" glyph="◷" />
              <Chip label={task.priority} tone={task.priorityTone} glyph="•" />
            </View>
          </View>

          <PreviewNotice />

          <Card>
            <AppText variant="headline">{strings.preview.tasks.instructions}</AppText>
            <AppText>{task.description}</AppText>
            <View className="gap-4 pt-2">
              {task.instructions.map((instruction, index) => (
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

          {completed ? (
            <Chip label={strings.preview.tasks.completed} tone="success" glyph="✓" />
          ) : null}
        </ScrollView>
        <BottomActionBar>
          <Button
            label={completed ? strings.preview.tasks.detailUndo : strings.preview.tasks.detailAction}
            onPress={() => setCompleted((current) => !current)}
            variant={completed ? 'secondary' : 'primary'}
            fullWidth
          />
        </BottomActionBar>
      </SafeAreaView>
    </ScreenBackground>
  );
}
