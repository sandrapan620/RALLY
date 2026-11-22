import { IconChecklist, IconHome, IconMessageCircle, IconUser, IconUsersGroup } from '@tabler/icons-react-native';
import { Tabs } from 'expo-router';

import { withReportShortcut } from '@/components/ReportIncidentShortcut';
import { tabIcon } from '@/components/TabIcon';
import { strings } from '@/lib/strings';
import { tabScreenOptions } from '@/lib/tabBar';

/** Lead tabs, with Tabler icons (components/TabIcon.tsx). */
export default function LeadLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions} screenLayout={withReportShortcut}>
      <Tabs.Screen name="index" options={{ title: strings.screens.home, tabBarIcon: tabIcon(IconHome) }} />
      <Tabs.Screen name="tasks" options={{ title: strings.screens.tasks, tabBarIcon: tabIcon(IconChecklist) }} />
      <Tabs.Screen name="group" options={{ title: strings.screens.group, tabBarIcon: tabIcon(IconUsersGroup) }} />
      <Tabs.Screen name="chat" options={{ title: strings.screens.chat, tabBarIcon: tabIcon(IconMessageCircle) }} />
      <Tabs.Screen name="profile" options={{ title: strings.screens.profile, tabBarIcon: tabIcon(IconUser) }} />
    </Tabs>
  );
}
