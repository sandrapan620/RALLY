import { Tabs } from 'expo-router';

import { strings } from '@/lib/strings';
import { tabScreenOptions } from '@/lib/tabBar';

/** Manager tabs. Icons and the floating tab bar come with the design-system screens. */
export default function ManagerLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: strings.screens.dashboard }} />
      <Tabs.Screen name="shifts" options={{ title: strings.screens.shiftsTasks }} />
      <Tabs.Screen name="incidents" options={{ title: strings.screens.incidents }} />
      <Tabs.Screen name="chat" options={{ title: strings.screens.chat }} />
      <Tabs.Screen name="profile" options={{ title: strings.screens.profile }} />
    </Tabs>
  );
}
