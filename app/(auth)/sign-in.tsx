import { router } from 'expo-router';
import { useState } from 'react';

import { StepScreen } from '@/components/layout/StepScreen';
import { Button, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useSendCode } from '@/lib/queries/onboarding';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email entry. Sends the 6-digit sign-in code. */
export default function SignIn() {
  const s = strings.onboarding.email;
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const sendCode = useSendCode();

  const valid = EMAIL.test(email.trim());
  const error = touched && !valid ? s.invalid : sendCode.isError ? errorMessage(sendCode.error) : undefined;

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    const address = email.trim();
    sendCode.mutate(address, {
      onSuccess: () => router.push({ pathname: '/verify-code', params: { email: address } }),
    });
  };

  return (
    <StepScreen
      step={onboardingStep('signIn')}
      title={s.title}
      actions={<Button label={s.send} onPress={submit} loading={sendCode.isPending} fullWidth />}
    >
      <TextField
        label={s.label}
        placeholder={s.placeholder}
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(email.length > 0)}
        onSubmitEditing={submit}
        error={error}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        returnKeyType="send"
      />
    </StepScreen>
  );
}
