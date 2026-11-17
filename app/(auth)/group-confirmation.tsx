import { useRouter } from 'expo-router';

import { AppText, Button, Card, Chip } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { updateOnboardingPreview, useOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const { roleRequest } = useOnboardingPreview();

  return (
    <OnboardingFrame
      step={6}
      title={onboarding.groupTitle}
      description={onboarding.groupBody}
      actions={
        <>
          <Button
            label={onboarding.groupAction}
            onPress={() => {
              updateOnboardingPreview({ groupConfirmed: true });
              router.push('/notification-permission');
            }}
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
      {roleRequest === 'lead' || roleRequest === 'manager' ? (
        <Card tone="muted">
          <Chip label={strings.roles[roleRequest]} tone="warn" glyph="◷" />
          <AppText variant="label" tone="ink2">
            {onboarding.completeRequestPending(strings.roles[roleRequest])}
          </AppText>
        </Card>
      ) : null}
      <Card tone="highlight">
        <AppText variant="title2">{onboarding.groupName}</AppText>
        <AppText>{onboarding.eventName}</AppText>
      </Card>
      <Card>
        <AppText variant="label">{onboarding.groupLeadLabel}</AppText>
        <AppText variant="headline">{onboarding.groupLeadName}</AppText>
        <AppText variant="label" className="pt-2">
          {onboarding.groupEventLabel}
        </AppText>
        <AppText>{onboarding.eventName}</AppText>
      </Card>
      <AppText variant="label" tone="ink2">
        {onboarding.groupChangeHelp}
      </AppText>
    </OnboardingFrame>
  );
}
