import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';
import { resetOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();

  return (
    <OnboardingFrame
      title={onboarding.welcomeTitle}
      description={onboarding.welcomeBody}
      actions={
        <Button
          label={onboarding.welcomeAction}
          onPress={() => {
            resetOnboardingPreview();
            router.push('/sign-in');
          }}
          fullWidth
        />
      }
    >
      <AppText variant="label" tone="ink2">
        {onboarding.welcomeEyebrow}
      </AppText>
      {onboarding.welcomeFeatures.map((feature) => (
        <Card key={feature.title} className="flex-row items-center gap-4">
          <View className="h-12 w-12 items-center justify-center rounded-input bg-accentSoft">
            <AppText variant="title2" importantForAccessibility="no">
              {feature.icon}
            </AppText>
          </View>
          <View className="flex-1 gap-1">
            <AppText variant="headline">{feature.title}</AppText>
            <AppText tone="ink2">{feature.body}</AppText>
          </View>
        </Card>
      ))}
      <AppText variant="label" tone="ink2" className="text-center">
        {onboarding.welcomeFooter}
      </AppText>
    </OnboardingFrame>
  );
}
