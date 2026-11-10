import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/lib/theme';

type BottomActionBarProps = {
  /** Usually one `<Button fullWidth />`; add a `ghost` Button under it for a secondary action. */
  children: ReactNode;
};

/**
 * PRD 4.4 "primary action at the bottom within thumb reach".
 * Put it after the screen's ScrollView (not inside it) so it stays pinned
 * above the home indicator. Inside a tab screen the tab bar already covers
 * the bottom inset, so only the base padding applies there.
 */
export function BottomActionBar({ children }: BottomActionBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="gap-2 border-t border-line bg-surface px-6 pt-3"
      style={{ paddingBottom: Math.max(insets.bottom, spacing[4]) }}
    >
      {children}
    </View>
  );
}
