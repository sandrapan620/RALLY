import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, Card } from '@/components/ui';
import { setPreviewRole } from '@/lib/devRole';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

/**
 * Last onboarding step: ask for push permission, with a reason, at the moment it's useful.
 * TODO(FE-03): "Turn on" calls expo-notifications' requestPermissionsAsync and saves the
 * push token once that package is added (needs a new development build).
 */
export default function Notifications() {
  const s = strings.onboarding.notifications;
  // TEMPORARY: entering the app goes through the FE-01 preview role until BE-07 adds real sessions.
  const finish = () => setPreviewRole('volunteer');

  return (
    <StepScreen
      step={onboardingStep('notifications')}
      emoji="🔔"
      title={s.title}
      body={s.body}
      actions={
        <>
          <Button label={s.allow} onPress={finish} fullWidth />
          <View className="items-center">
            <Button label={s.skip} variant="ghost" size="md" onPress={finish} />
          </View>
        </>
      }
    >
      <Card className="gap-2">
        {s.examples.map((example) => (
          <AppText key={example}>{`• ${example}`}</AppText>
        ))}
      </Card>
    </StepScreen>
  );
}
