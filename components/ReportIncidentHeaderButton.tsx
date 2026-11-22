import { useRouter } from 'expo-router';

import { ReportIncidentIcon } from '@/components/ReportIncidentIcon';
import { PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';

/**
 * Report icon for stack screens with a header (shift and task details).
 * Lives in the header so it never covers a screen's BottomActionBar.
 */
export function ReportIncidentHeaderButton() {
  const router = useRouter();

  return (
    <PressableScale
      onPress={() => router.push('/incident/new')}
      accessibilityRole="button"
      accessibilityLabel={strings.screens.newIncident}
      className="min-h-touch min-w-touch items-center justify-center"
    >
      <ReportIncidentIcon size="sm" />
    </PressableScale>
  );
}
