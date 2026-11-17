import { useRouter } from 'expo-router';

import { AppText, Button, Card, PressableScale } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import {
  updateOnboardingPreview,
  useOnboardingPreview,
  type OnboardingRole,
} from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();
  const { roleRequest } = useOnboardingPreview();

  return (
    <OnboardingFrame
      step={5}
      title={onboarding.roleTitle}
      description={onboarding.roleBody}
      actions={
        <>
          <Button
            label={onboarding.roleAction}
            onPress={() => {
              if (!roleRequest) return;
              router.push('/group-confirmation');
            }}
            disabled={!roleRequest}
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
      {onboarding.roles.map((option) => {
        const selected = roleRequest === option.id;
        const description = onboarding[option.descriptionKey];
        return (
          <PressableScale
            key={option.id}
            onPress={() => updateOnboardingPreview({ roleRequest: option.id as OnboardingRole })}
            accessibilityRole="button"
            accessibilityLabel={`${option.title}. ${description}`}
            accessibilityState={{ selected }}
          >
            <Card tone={selected ? 'highlight' : 'default'}>
              <AppText variant="headline">{option.title}</AppText>
              <AppText tone="ink2">{description}</AppText>
              {selected ? <AppText variant="label">{onboarding.roleSelected} ✓</AppText> : null}
            </Card>
          </PressableScale>
        );
      })}
      <Card tone="muted">
        <AppText variant="label" tone="ink2">
          {onboarding.roleBody}
        </AppText>
      </Card>
    </OnboardingFrame>
  );
}
