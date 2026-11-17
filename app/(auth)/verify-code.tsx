import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button, CodeInput } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { updateOnboardingPreview, useOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const { email } = useOnboardingPreview();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  return (
    <OnboardingFrame
      step={2}
      title={onboarding.codeTitle}
      description={onboarding.codeBody(email)}
      actions={
        <>
          <Button
            label={onboarding.codeAction}
            onPress={() => {
              if (code !== onboarding.demoOtp) {
                setError(true);
                return;
              }
              updateOnboardingPreview({ emailVerified: true });
              router.push('/confirm-age');
            }}
            fullWidth
          />
          <Button
            label={onboarding.editEmail}
            onPress={() => router.replace('/sign-in')}
            variant="ghost"
            size="md"
            fullWidth
          />
        </>
      }
    >
      <CodeInput
        value={code}
        onChangeText={(value) => {
          setCode(value);
          setError(false);
        }}
        help={onboarding.codeHelp}
        error={error ? onboarding.codeError : undefined}
      />
    </OnboardingFrame>
  );
}
