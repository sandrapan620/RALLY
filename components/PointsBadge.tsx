import { router } from 'expo-router';

import { PointsStar } from '@/components/PointsStar';
import { PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';

type PointsBadgeProps = {
  balance: number;
};

/** Points balance in a star at the top right of Home. Tapping opens the Points tab. */
export function PointsBadge({ balance }: PointsBadgeProps) {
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
