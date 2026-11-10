import { ActivityIndicator, View } from 'react-native';

import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';
import { AppText } from './AppText';

export type LoadingStateProps = { label?: string };

/** Shared loading state for data screens. */
export function LoadingState({ label = strings.ui.loading }: LoadingStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-6" accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator color={colors.primary} size="large" />
      <AppText variant="label" tone="ink2">
        {label}
      </AppText>
    </View>
  );
}
