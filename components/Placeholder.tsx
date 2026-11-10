import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

type PlaceholderProps = {
  title: string;
  /** Route path shown for orientation while screens are stubs. */
  route: string;
  children?: ReactNode;
};

/**
 * Temporary stand-in for screens not built yet (FE-01 scaffold).
 * Replace with real UI from components/ui in each screen's own task.
 */
export function Placeholder({ title, route, children }: PlaceholderProps) {
  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <View className="flex-1 gap-3 p-6">
          <AppText variant="title1" accessibilityRole="header">
            {title}
          </AppText>
          <AppText variant="caption" tone="ink2">
            {route}
          </AppText>
          <AppText tone="ink2">{strings.placeholder.comingSoon}</AppText>
          {children}
        </View>
      </SafeAreaView>
    </ScreenBackground>
  );
}
