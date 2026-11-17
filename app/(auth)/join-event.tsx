import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, TextField } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { updateOnboardingPreview, useOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const { eventCode } = useOnboardingPreview();
  const [invite, setInvite] = useState(eventCode);
  const [error, setError] = useState(false);
  const [qrNotice, setQrNotice] = useState(false);

  const continueToRole = () => {
    const normalized = invite.trim().toUpperCase();
    const valid = normalized === 'RALLY28' || normalized.endsWith('/RALLY28');
    if (!valid) {
      setError(true);
      return;
    }
    updateOnboardingPreview({ eventCode: 'RALLY28' });
    router.push('/role-request');
  };

  return (
    <OnboardingFrame
      step={4}
      title={onboarding.joinTitle}
      description={onboarding.joinBody}
      actions={
        <>
          <Button label={onboarding.joinAction} onPress={continueToRole} fullWidth />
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
      <Card className="gap-4">
        <TextField
          label={onboarding.eventCodeLabel}
          placeholder={onboarding.eventCodePlaceholder}
          value={invite}
          onChangeText={(value) => {
            setInvite(value);
            setError(false);
            setQrNotice(false);
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={continueToRole}
          error={error ? onboarding.eventCodeError : undefined}
          help={onboarding.eventCodeHelp}
        />
        <Button
          label={onboarding.sampleQrAction}
          onPress={() => {
            setInvite('RALLY28');
            setError(false);
            setQrNotice(true);
          }}
          variant="secondary"
          size="md"
          fullWidth
        />
        {qrNotice ? (
          <View className="rounded-input bg-surface2 p-3">
            <AppText variant="label">{onboarding.sampleQrNotice}</AppText>
          </View>
        ) : null}
      </Card>
      <Card tone="muted">
        <AppText variant="headline">{onboarding.eventName}</AppText>
        <AppText tone="ink2">{onboarding.eventCodeHelp}</AppText>
      </Card>
    </OnboardingFrame>
  );
}
