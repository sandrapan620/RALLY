import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { Button, ChoiceRow } from '@/components/ui';
import type { RequestedRole } from '@/lib/mock/api';
import { useRequestRole } from '@/lib/queries/onboarding';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

const roles: { role: RequestedRole; emoji: string }[] = [
  { role: 'volunteer', emoji: '🙋' },
  { role: 'lead', emoji: '🧭' },
  { role: 'manager', emoji: '📋' },
];

/**
 * Role request (PRD 2). Lead and manager are only requests: they stay pending
 * until a manager approves, so nobody can grant themselves a role.
 */
export default function RoleRequest() {
  const s = strings.onboarding.role;
  const [role, setRole] = useState<RequestedRole>('volunteer');
  const request = useRequestRole();

  const submit = () =>
    request.mutate(role, {
      onSuccess: () =>
        role === 'volunteer'
          ? router.push('/confirm-group')
          : router.push({ pathname: '/pending-approval', params: { role } }),
    });

  return (
    <StepScreen
      step={onboardingStep('roleRequest')}
      title={s.title}
      actions={<Button label={s.continue} onPress={submit} loading={request.isPending} fullWidth />}
    >
      <View className="gap-3" accessibilityRole="radiogroup">
        {roles.map(({ role: r, emoji }) => (
          <ChoiceRow
            key={r}
            emoji={emoji}
            title={s.options[r].title}
            body={s.options[r].body}
            selected={role === r}
            onPress={() => setRole(r)}
          />
        ))}
      </View>
    </StepScreen>
  );
}
