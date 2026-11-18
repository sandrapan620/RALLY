import { Tabs } from 'expo-router';

import { withReportShortcut } from '@/components/ReportIncidentShortcut';
import { strings } from '@/lib/strings';
import { tabScreenOptions } from '@/lib/tabBar';

/** Lead tabs. Icons and the floating tab bar come with the design-system screens. */
export default function LeadLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions} screenLayout={withReportShortcut}>
      <Tabs.Screen name="index" options={{ title: strings.screens.home }} />
      <Tabs.Screen name="tasks" options={{ title: strings.screens.tasks }} />
      <Tabs.Screen name="group" options={{ title: strings.screens.group }} />
      <Tabs.Screen name="chat" options={{ title: strings.screens.chat }} />
      <Tabs.Screen name="profile" options={{ title: strings.screens.profile }} />
    </Tabs>
  );
}
