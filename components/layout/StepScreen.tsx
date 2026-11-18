import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BottomActionBar, IconButton, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

type StepScreenProps = {
  title: string;
  /** One short line under the title. Keep it optional and brief. */
  body?: string;
  /** Large emoji above the title for status screens (pending, sent). */
  emoji?: string;
  /** Onboarding position, shown as "Step 2 of 7" above the title. */
  step?: { current: number; total: number };
  /** Top-left control: back (pushed steps), close (modals) or none. */
  nav?: 'back' | 'close' | 'none';
  children?: ReactNode;
  /** Buttons pinned at the bottom: one primary, optionally a ghost under it. */
  actions?: ReactNode;
};

/**
 * Shared layout for single-task screens (onboarding steps, the "Can't make it" sheet):
 * a way out, a title, one line, content, and the primary action pinned within
 * thumb reach above the keyboard.
 */
export function StepScreen({ title, body, emoji, step, nav = 'back', children, actions }: StepScreenProps) {
  const showNav = nav !== 'none';
  // Checked on press, not during render: reading navigation state while rendering warns and can be stale.
  // A deep link (e.g. an invite opening /join-event) can be the first screen, so fall back to the start.
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className={`h-14 justify-center px-4 ${nav === 'close' ? 'items-end' : 'items-start'}`}>
            {showNav ? (
              <IconButton
                icon={<AppText variant="headline">{nav === 'close' ? '✕' : '←'}</AppText>}
                onPress={leave}
                accessibilityLabel={nav === 'close' ? strings.ui.close : strings.onboarding.back}
              />
            ) : null}
          </View>
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-6 px-6 pb-8 pt-4"
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-2">
              {step ? (
                <AppText variant="label" tone="ink2">
                  {strings.onboarding.step(step.current, step.total)}
                </AppText>
              ) : null}
              {emoji ? (
                <AppText variant="display" importantForAccessibility="no">
                  {emoji}
                </AppText>
              ) : null}
              <AppText variant="title1" accessibilityRole="header">
                {title}
              </AppText>
              {body ? <AppText tone="ink2">{body}</AppText> : null}
            </View>
            {children}
          </ScrollView>
          {actions ? <BottomActionBar>{actions}</BottomActionBar> : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
