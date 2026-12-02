import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BottomActionBar, Button, Card, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

/** Welcome: the first screen a signed-out person sees. */
export default function Welcome() {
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
        </ScrollView>
        <BottomActionBar>
          <Button label={s.start} onPress={() => router.push('/choose-role')} fullWidth />
        </BottomActionBar>
      </SafeAreaView>
    </ScreenBackground>
  );
}
