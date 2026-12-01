import { router } from 'expo-router';
import { View } from 'react-native';

import { RallyMascot } from '@/components/mascot/RallyMascot';
import { RallySpeechBubble } from '@/components/mascot/RallySpeechBubble';
import { AppText, PressableScale } from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

type PointsBadgeProps = {
  balance: number;
};

/**
 * RALLY celebrates the balance at the top right of Home. Tapping opens Points.
 * Leads have no Points tab (PRD 4.1), so for them it's display-only.
 */
export function PointsBadge({ balance }: PointsBadgeProps) {
  const isLead = usePreviewRole() === 'lead';
  if (isLead) {
    return (
      <View accessible accessibilityLabel={strings.home.pointsOnly(balance)}>
        <BalanceMascot balance={balance} />
      </View>
    );
  }
  return (
    <PressableScale
      onPress={() => router.push('/points')}
      accessibilityRole="button"
      accessibilityLabel={strings.home.pointsA11y(balance)}
      className="min-h-24 min-w-24 items-center"
    >
      <BalanceMascot balance={balance} />
    </PressableScale>
  );
}

function BalanceMascot({ balance }: { balance: number }) {
  return (
    <View className="w-24 items-center" importantForAccessibility="no-hide-descendants">
      <RallyMascot size={62} mood="celebrate" motion="pulse" />
      <View className="-mt-2">
        <RallySpeechBubble variant="points">
          <AppText variant="bodyStrong" numeric>{strings.home.pointsSpeech(balance)}</AppText>
        </RallySpeechBubble>
      </View>
    </View>
  );
}
