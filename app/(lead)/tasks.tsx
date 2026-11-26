import { router } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { TaskManageList } from '@/components/manage/TaskManageList';
import { Button, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

/** Lead Tasks tab: the group's tasks, editable (lead scope = own group only). */
export default function LeadTasks() {
  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName={TAB_SCREEN_CONTENT}>
          <ScreenHeader
            title={strings.manage.tasks}
            accessory={
              <Button
                label={strings.manage.new}
                size="md"
                onPress={() => router.push({ pathname: '/manage/task/[id]', params: { id: 'new' } })}
                accessibilityLabel={strings.manage.newTaskA11y}
              />
            }
          />
          <TaskManageList />
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
