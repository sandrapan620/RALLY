import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BottomActionBar, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';
import { OnboardingPreviewNotice } from './OnboardingPreviewNotice';

type OnboardingFrameProps = {
  step?: number;
  title: string;
  description?: string;
  children?: ReactNode;
  actions: ReactNode;
};

export function OnboardingFrame({
  step,
  title,
  description,
  children,
  actions,
}: OnboardingFrameProps) {
  const onboarding = strings.preview.onboarding;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 px-5 pb-8 pt-4"
          keyboardShouldPersistTaps="handled"
        >
          {step ? (
            <View className="gap-2">
              <AppText variant="label" tone="ink2">
                {onboarding.step(step, onboarding.stepNames.length)}
              </AppText>
              <View
                className="h-2 overflow-hidden rounded-pill bg-surface"
                accessibilityRole="progressbar"
                accessibilityLabel={onboarding.step(step, onboarding.stepNames.length)}
                accessibilityValue={{
                  min: 1,
                  max: onboarding.stepNames.length,
                  now: step,
                }}
              >
                <View
                  className="h-full rounded-pill bg-primary"
                  style={{ width: `${(step / onboarding.stepNames.length) * 100}%` }}
                />
              </View>
            </View>
          ) : null}

          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {title}
            </AppText>
            {description ? <AppText tone="ink2">{description}</AppText> : null}
          </View>

          <OnboardingPreviewNotice />
          {children}
        </ScrollView>
        <BottomActionBar>{actions}</BottomActionBar>
      </SafeAreaView>
    </ScreenBackground>
  );
}
