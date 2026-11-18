import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui';
import { strings } from '@/lib/strings';

/**
 * PRD 4.1 "always visible" Report button for the volunteer and lead tabs.
 * Rendered through the tab navigator's `screenLayout`, so it sits inside the
 * screen area and stays above the tab bar on every device without measuring it.
 * Screens outside the tabs use ReportIncidentHeaderButton instead.
 */
export function ReportIncidentShortcut() {
  const router = useRouter();

  return (
    <View pointerEvents="box-none" className="absolute bottom-4 right-5">
      <Button
        label={strings.screens.newIncident}
        onPress={() => router.push('/incident/new')}
        variant="danger"
        size="md"
      />
    </View>
  );
}

/** `screenLayout` for the volunteer and lead tab navigators. */
export function withReportShortcut({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1">
      {children}
      <ReportIncidentShortcut />
    </View>
  );
}
