import { router } from 'expo-router';
import { View } from 'react-native';

import { PointsStar } from '@/components/PointsStar';
import { PressableScale } from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

type PointsBadgeProps = {
  balance: number;
};

/**
 * Points balance in a star at the top right of Home. Tapping opens the Points tab.
 * Leads have no Points tab (PRD 4.1), so for them it's display-only.
 */
export function PointsBadge({ balance }: PointsBadgeProps) {
  const isLead = usePreviewRole() === 'lead';
  if (isLead) {
    return (
      <View className="-mt-3" accessible accessibilityLabel={strings.home.pointsOnly(balance)}>
        <PointsStar points={balance} size="lg" />
      </View>
    );
  }
  return (
    <PressableScale
      onPress={() => router.push('/points')}
      accessibilityRole="button"
      accessibilityLabel={strings.home.pointsA11y(balance)}
      className="-mt-3"
    >
      <PointsStar points={balance} size="lg" />
    </PressableScale>
  );
}
