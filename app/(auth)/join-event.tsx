import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { StepScreen } from '@/components/layout/StepScreen';
import { Button, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useJoinEvent } from '@/lib/queries/onboarding';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

/**
 * Join by event code. Invite links open the app with the code filled in
 * (`?code=`), so typing a URL is never needed.
 * TODO(FE-03): add "Scan QR" once expo-camera is installed (it's also needed for check-in).
 */
export default function JoinEvent() {
  const s = strings.onboarding.join;
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(params.code ?? '');
  const join = useJoinEvent();
  const ready = code.trim().length > 0;

  const submit = () => {
    if (!ready) return;
    join.mutate(code, { onSuccess: () => router.push('/role-request') });
  };

  return (
    <StepScreen
      step={onboardingStep('joinEvent')}
      title={s.title}
      actions={<Button label={s.join} onPress={submit} disabled={!ready} loading={join.isPending} fullWidth />}
    >
      <TextField
        label={s.label}
        help={s.help}
        value={code}
        onChangeText={(v) => {
          setCode(v);
          if (join.isError) join.reset();
        }}
        onSubmitEditing={submit}
        error={join.isError ? errorMessage(join.error) : undefined}
        autoFocus
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="go"
      />
    </StepScreen>
  );
}
