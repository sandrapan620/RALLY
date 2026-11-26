import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui';

/** A short label above an editor control. */
export function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <AppText variant="label">{label}</AppText>
      {children}
    </View>
  );
}
