import { IconAlertTriangle, IconCalendarEvent, IconLayoutDashboard, IconMessageCircle, IconUser } from '@tabler/icons-react-native';
import { Tabs } from 'expo-router';

import { tabIcon } from '@/components/TabIcon';
import { strings } from '@/lib/strings';
import { tabScreenOptions } from '@/lib/tabBar';

/** Manager tabs, with Tabler icons (components/TabIcon.tsx). */
export default function ManagerLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: strings.screens.dashboard, tabBarIcon: tabIcon(IconLayoutDashboard) }} />
      <Tabs.Screen name="shifts" options={{ title: strings.screens.shiftsTasks, tabBarIcon: tabIcon(IconCalendarEvent) }} />
      <Tabs.Screen name="incidents" options={{ title: strings.screens.incidents, tabBarIcon: tabIcon(IconAlertTriangle) }} />
      <Tabs.Screen name="chat" options={{ title: strings.screens.chat, tabBarIcon: tabIcon(IconMessageCircle) }} />
      <Tabs.Screen name="profile" options={{ title: strings.screens.profile, tabBarIcon: tabIcon(IconUser) }} />
    </Tabs>
  );
}
