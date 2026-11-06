import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      <View className="flex-1 gap-3 p-6">
        <Text className="text-3xl font-semibold text-black" accessibilityRole="header">
          {title}
        </Text>
        <Text className="font-mono text-sm text-neutral-500">{route}</Text>
        <Text className="text-base text-neutral-700">{strings.placeholder.comingSoon}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}
