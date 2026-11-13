import { router, useLocalSearchParams } from 'expo-router';

import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui';
import { strings } from '@/lib/strings';

/** Shown after requesting lead or manager. They use the app as a volunteer until approved. */
export default function PendingApproval() {
  const s = strings.onboarding.pending;
  const { role } = useLocalSearchParams<{ role: 'lead' | 'manager' }>();
  const roleName = strings.roles[role === 'manager' ? 'manager' : 'lead'].toLowerCase();

  return (
    <StepScreen
      emoji="⏳"
      title={s.title}
      body={s.body(roleName)}
      actions={<Button label={s.continue} onPress={() => router.push('/confirm-group')} fullWidth />}
    />
  );
}
