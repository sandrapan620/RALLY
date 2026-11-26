import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { ShiftManageList } from '@/components/manage/ShiftManageList';
import { TaskManageList } from '@/components/manage/TaskManageList';
import { Button, ScreenBackground, SegmentedControl, type SegmentedOption } from '@/components/ui';
import { strings } from '@/lib/strings';

const s = strings.manage;

type Mode = 'shifts' | 'tasks';
const views: SegmentedOption<Mode>[] = [
  { value: 'shifts', label: s.shifts },
  { value: 'tasks', label: s.tasks },
];

/** Manager Shifts & tasks tab (M2–M4): one list at a time, New opens the matching editor. */
export default function ManagerShiftsTasks() {
  const [view, setView] = useState<Mode>('shifts');
  const openNew = () =>
    router.push({ pathname: view === 'shifts' ? '/manage/shift/[id]' : '/manage/task/[id]', params: { id: 'new' } });

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName={TAB_SCREEN_CONTENT}>
          <ScreenHeader
            title={s.tabTitle}
            accessory={
              <Button
                label={s.new}
                size="md"
                onPress={openNew}
                accessibilityLabel={view === 'shifts' ? s.newShiftA11y : s.newTaskA11y}
              />
            }
          />
          <SegmentedControl options={views} value={view} onChange={setView} />
          {view === 'shifts' ? <ShiftManageList /> : <TaskManageList />}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
