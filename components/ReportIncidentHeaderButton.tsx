import { useRouter } from 'expo-router';

import { AppText, PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';

/**
 * Report button for stack screens with a header (shift, task, schedule).
 * Lives in the header so it never covers a screen's BottomActionBar.
 */
export function ReportIncidentHeaderButton() {
  const router = useRouter();

  return (
    <PressableScale
      onPress={() => router.push('/incident/new')}
      accessibilityRole="button"
      accessibilityLabel={strings.screens.newIncident}
      className="min-h-touch min-w-touch items-center justify-center px-2"
    >
      <AppText variant="bodyStrong" tone="danger">
        {strings.screens.reportShort}
      </AppText>
    </PressableScale>
  );
}
