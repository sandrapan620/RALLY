import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';
import { OnboardingFrame } from '@/components/onboarding/OnboardingFrame';
import { updateOnboardingPreview } from '@/lib/onboardingPreview';
import { strings } from '@/lib/strings';

const onboarding = strings.preview.onboarding;

export default function Screen() {
  const router = useRouter();

  const finish = (choice: 'allowed' | 'skipped') => {
    updateOnboardingPreview({ notificationsChoice: choice });
    router.push('/onboarding-complete');
  };

  return (
    <OnboardingFrame
      step={7}
      title={onboarding.notificationsTitle}
      description={onboarding.notificationsBody}
      actions={
        <>
          <Button
            label={onboarding.notificationAllow}
            onPress={() => finish('allowed')}
            fullWidth
          />
          <Button
            label={onboarding.notificationSkip}
            onPress={() => finish('skipped')}
            variant="ghost"
            size="md"
            fullWidth
          />
        </>
      }
    >
      <Card className="gap-3">
        {onboarding.notificationExamples.map((example) => (
          <View key={example} className="flex-row items-start gap-3">
            <AppText variant="headline" tone="success" importantForAccessibility="no">
              ✓
            </AppText>
            <AppText className="flex-1">{example}</AppText>
          </View>
        ))}
      </Card>
      <Card tone="muted">
        <AppText variant="label" tone="ink2">
          {onboarding.notificationPreviewNote}
        </AppText>
      </Card>
    </OnboardingFrame>
  );
}
