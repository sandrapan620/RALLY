import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { Button, CodeInput } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useSendCode, useVerifyCode } from '@/lib/queries/onboarding';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

const LENGTH = 6;

/** 6-digit email code. Submits on its own once all digits are in. */
export default function VerifyCode() {
  const s = strings.onboarding.code;
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const verify = useVerifyCode();
  const resend = useSendCode();

  const submit = (value = code) => {
    if (value.length !== LENGTH || verify.isPending) return;
    verify.mutate({ email, code: value }, { onSuccess: () => router.push('/confirm-age') });
  };

  const help = resend.isSuccess ? s.resent : s.sentTo(email);

  return (
    <StepScreen
      step={onboardingStep('verifyCode')}
      title={s.title}
      actions={
        <>
          <Button
            label={s.verify}
            onPress={() => submit()}
            disabled={code.length !== LENGTH}
            loading={verify.isPending}
            fullWidth
          />
          <View className="items-center">
            <Button
              label={s.resend}
              variant="ghost"
              size="md"
              loading={resend.isPending}
              onPress={() => {
                setCode('');
                verify.reset();
                resend.mutate(email);
              }}
            />
          </View>
        </>
      }
    >
      <CodeInput
        value={code}
        onChangeText={(v) => {
          setCode(v);
          if (verify.isError) verify.reset();
        }}
        onComplete={submit}
        length={LENGTH}
        help={help}
        error={verify.isError ? errorMessage(verify.error) : undefined}
      />
    </StepScreen>
  );
}
