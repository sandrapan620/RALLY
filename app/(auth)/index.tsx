import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevRoleSwitcher } from '@/components/DevRoleSwitcher';
import { AppText, BottomActionBar, Button, Card, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

/** Welcome: the first screen a signed-out person sees. */
export default function Welcome() {
  const [showPreview, setShowPreview] = useState(false);
  const s = strings.onboarding.welcome;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView className="flex-1" contentContainerClassName="flex-grow justify-center gap-3 p-6">
          <AppText variant="display" accessibilityRole="header">
            {strings.app.name}
          </AppText>
          <AppText variant="title2" tone="ink2">
            {s.tagline}
          </AppText>
          <View className="gap-3 pt-6">
            {s.features.map((feature) => (
              <Card key={feature.title} className="flex-row items-center gap-4">
                <View className="h-12 w-12 items-center justify-center rounded-input bg-accentSoft">
                  <AppText variant="title2" importantForAccessibility="no">
                    {feature.emoji}
                  </AppText>
                </View>
                <View className="flex-1 gap-1">
                  <AppText variant="headline">{feature.title}</AppText>
                  <AppText tone="ink2">{feature.body}</AppText>
                </View>
              </Card>
            ))}
          </View>
          {/* TEMPORARY (FE-01): jump straight into a role until real sign-in exists. */}
          {__DEV__ && showPreview ? (
            <View className="gap-3">
              <DevRoleSwitcher />
              <Button label={strings.demo.open} variant="secondary" onPress={() => router.push('/demo')} fullWidth />
            </View>
          ) : null}
        </ScrollView>
        <BottomActionBar>
          <Button label={s.start} onPress={() => router.push('/sign-in')} fullWidth />
          {__DEV__ ? (
            <View className="items-center">
              <Button label={s.preview} variant="ghost" size="md" onPress={() => setShowPreview((v) => !v)} />
            </View>
          ) : null}
        </BottomActionBar>
      </SafeAreaView>
    </ScreenBackground>
  );
}
