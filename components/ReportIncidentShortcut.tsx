import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ReportIncidentIcon } from '@/components/ReportIncidentIcon';
import { PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';
import { shadow } from '@/lib/theme';

/**
 * PRD 4.1 "always visible" Report button for the volunteer and lead tabs, as an icon.
 * Rendered through the tab navigator's `screenLayout`, so it sits inside the
 * screen area and stays above the tab bar on every device without measuring it.
 * Screens outside the tabs use ReportIncidentHeaderButton instead.
 */
export function ReportIncidentShortcut() {
  const router = useRouter();

  return (
    <View pointerEvents="box-none" className="absolute bottom-4 right-5">
      <PressableScale
        onPress={() => router.push('/incident/new')}
        accessibilityRole="button"
        accessibilityLabel={strings.screens.newIncident}
        className="rounded-pill"
        style={{ boxShadow: shadow.card }}
      >
        <ReportIncidentIcon />
      </PressableScale>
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
