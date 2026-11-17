import { useRouter } from 'expo-router';

import { AppText, Button, Card } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { setPreviewRole } from '@/lib/devRole';
import { useOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const { roleRequest } = useOnboardingPreview();

  if (!roleRequest) {
    return (
      <OnboardingFrame
        title={onboarding.completeTitle}
        description={onboarding.completeBody}
        actions={
          <Button
            label={onboarding.completePendingAction}
            onPress={() => router.replace('/welcome')}
            fullWidth
          />
        }
      >
        <Card tone="muted">
          <AppText variant="label">{onboarding.completeAccountNote}</AppText>
        </Card>
      </OnboardingFrame>
    );
  }

  const isVolunteerPreview = roleRequest === 'volunteer';

  return (
    <OnboardingFrame
      title={onboarding.completeTitle}
      description={onboarding.completeBody}
      actions={
        <Button
          label={isVolunteerPreview ? onboarding.completeVolunteerAction : onboarding.completePendingAction}
          onPress={() => {
            if (isVolunteerPreview) {
              setPreviewRole('volunteer');
              router.replace('/(volunteer)');
            } else {
              router.replace('/welcome');
            }
          }}
          fullWidth
        />
      }
    >
      <Card tone="highlight">
        <AppText variant="headline">{strings.roles[roleRequest]}</AppText>
        {isVolunteerPreview ? (
          <AppText>{onboarding.completeAccountNote}</AppText>
        ) : (
          <AppText>{onboarding.completeRequestPending(strings.roles[roleRequest])}</AppText>
        )}
      </Card>
    </OnboardingFrame>
  );
}
