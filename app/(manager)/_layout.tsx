import { IconAlertTriangle, IconCalendarEvent, IconLayoutDashboard, IconMessageCircle, IconUser } from '@tabler/icons-react-native';
import { Tabs } from 'expo-router';

import { tabIcon } from '@/components/TabIcon';
import { useOpenIncidentCount } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { tabScreenOptions } from '@/lib/tabBar';
import { colors, fonts } from '@/lib/theme';

/** Manager tabs, with Tabler icons (components/TabIcon.tsx). */
export default function ManagerLayout() {
  // PRD 4.1: incident badge count on the Incidents tab (red is allowed: incidents only).
  const openIncidents = useOpenIncidentCount().data ?? 0;
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: strings.screens.dashboard, tabBarIcon: tabIcon(IconLayoutDashboard) }} />
      <Tabs.Screen name="shifts" options={{ title: strings.screens.shiftsTasks, tabBarIcon: tabIcon(IconCalendarEvent) }} />
      <Tabs.Screen
        name="incidents"
        options={{
          title: strings.screens.incidents,
          tabBarIcon: tabIcon(IconAlertTriangle),
          tabBarBadge: openIncidents > 0 ? openIncidents : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.danger, color: colors.onDanger, fontFamily: fonts.bodySemibold },
          tabBarAccessibilityLabel: strings.incidents.queue.tabA11y(openIncidents),
        }}
      />
      <Tabs.Screen name="chat" options={{ title: strings.screens.chat, tabBarIcon: tabIcon(IconMessageCircle) }} />
      <Tabs.Screen name="profile" options={{ title: strings.screens.profile, tabBarIcon: tabIcon(IconUser) }} />
    </Tabs>
  );
}
