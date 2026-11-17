import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, PressableScale } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { updateOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(false);

  return (
    <OnboardingFrame
      step={3}
      title={onboarding.ageTitle}
      description={onboarding.ageBody}
      actions={
        <>
          <Button
            label={onboarding.ageAction}
            onPress={() => {
              updateOnboardingPreview({ ageConfirmed: true });
              router.push('/join-event');
            }}
            disabled={!confirmed}
            accessibilityHint={confirmed ? undefined : onboarding.ageRequired}
            fullWidth
          />
          <Button
            label={onboarding.back}
            onPress={() => router.back()}
            variant="ghost"
            size="md"
            fullWidth
          />
        </>
      }
    >
      <Card tone="highlight">
        <PressableScale
          onPress={() => setConfirmed((value) => !value)}
          accessibilityRole="checkbox"
          accessibilityLabel={onboarding.ageConfirm}
          accessibilityState={{ checked: confirmed }}
          className="min-h-button-lg flex-row items-center gap-3"
        >
          <View className={`h-7 w-7 items-center justify-center rounded-chip border-2 ${confirmed ? 'border-primary bg-primary' : 'border-ink2 bg-surface'}`}>
            {confirmed ? (
              <AppText variant="label" tone="onPrimary" importantForAccessibility="no">
                ✓
              </AppText>
            ) : null}
          </View>
          <AppText variant="bodyStrong" className="flex-1">
            {onboarding.ageConfirm}
          </AppText>
        </PressableScale>
      </Card>
    </OnboardingFrame>
  );
}
