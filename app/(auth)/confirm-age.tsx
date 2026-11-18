import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, Card } from '@/components/ui';
import { useConfirmAge } from '@/lib/queries/onboarding';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

/** 18+ confirmation (PRD 2). Under-18s stop here, so no minors' data is collected. */
export default function ConfirmAge() {
  const s = strings.onboarding.age;
  const [under, setUnder] = useState(false);
  const confirm = useConfirmAge();

  return (
    <StepScreen
      step={onboardingStep('confirmAge')}
      title={s.title}
      body={s.body}
      actions={
        <>
          <Button
            label={s.yes}
            onPress={() => confirm.mutate(undefined, { onSuccess: () => router.push('/join-event') })}
            loading={confirm.isPending}
            fullWidth
          />
          <View className="items-center">
            <Button label={s.no} variant="ghost" size="md" onPress={() => setUnder(true)} />
          </View>
        </>
      }
    >
      {under ? (
        <Card tone="muted" accessibilityLiveRegion="polite">
          <AppText>{s.under}</AppText>
        </Card>
      ) : null}
    </StepScreen>
  );
}
