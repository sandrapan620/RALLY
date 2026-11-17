import { useRouter } from 'expo-router';
import { useState } from 'react';

import { DevRoleSwitcher } from '@/components/DevRoleSwitcher';
import { Button, TextField } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { updateOnboardingPreview, useOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const { email: savedEmail } = useOnboardingPreview();
  const [email, setEmail] = useState(savedEmail);
  const [error, setError] = useState(false);

  return (
    <OnboardingFrame
      step={1}
      title={onboarding.emailTitle}
      description={onboarding.emailBody}
      actions={
        <>
          <Button
            label={onboarding.emailAction}
            onPress={() => {
              const normalizedEmail = email.trim().toLowerCase();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                setError(true);
                return;
              }
              updateOnboardingPreview({ email: normalizedEmail, emailVerified: false });
              router.push('/verify-code');
            }}
            fullWidth
          />
          <Button
            label={onboarding.back}
            onPress={() => router.replace('/welcome')}
            variant="ghost"
            size="md"
            fullWidth
          />
        </>
      }
    >
      <TextField
        label={onboarding.emailLabel}
        placeholder={onboarding.emailPlaceholder}
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setError(false);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
        returnKeyType="done"
        error={error ? onboarding.emailError : undefined}
      />
      <DevRoleSwitcher />
    </OnboardingFrame>
  );
}
