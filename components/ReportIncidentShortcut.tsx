import { useRouter, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';

import { Button } from '@/components/ui';
import type { PreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

type ReportIncidentShortcutProps = {
  role: PreviewRole | null;
};

export function ReportIncidentShortcut({ role }: ReportIncidentShortcutProps) {
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();

  const isIncidentForm = segments[0] === 'incident' && segments[1] === 'new';
  const isCheckIn = segments[0] === 'check-in';

  if ((role !== 'volunteer' && role !== 'lead') || isIncidentForm || isCheckIn) {
    return null;
  }

  const isTabScreen = segments[0] === '(volunteer)' || segments[0] === '(lead)';
  const isChatScreen = segments[0] === 'chat';
  const isChatThread = isChatScreen && segments[1] !== 'new';

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        right: 20,
        bottom: insets.bottom + (isTabScreen ? 72 : isChatThread ? 220 : 16),
      }}
    >
      <Button
        label={strings.screens.newIncident}
        onPress={() => router.push('/incident/new')}
        variant="danger"
        size="md"
        accessibilityLabel={strings.screens.newIncident}
      />
    </View>
  );
}
