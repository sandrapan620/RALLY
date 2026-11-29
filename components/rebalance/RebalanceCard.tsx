import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';
import type { Plan } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance.card;

/** Manager Dashboard: "60 of 100 checked in", hours at risk, one tap to Rebalance. */
export function RebalanceCard({ plan }: { plan: Plan }) {
  const lead = plan.moves[0]?.toLeadName ?? '';
  const status =
    plan.status === 'draft'
      ? s.atRisk(plan.staticHours)
      : plan.status === 'sent'
        ? s.waiting(lead)
        : s.done(plan.adaptiveHours);

  return (
    <Card tone="highlight">
      <View className="flex-row items-center gap-3">
        <AppText variant="title2" importantForAccessibility="no">
          {plan.status === 'approved' ? '✓' : '⚠︎'}
        </AppText>
        <View className="flex-1">
          <AppText variant="headline" numeric>
            {s.title(plan.checkedIn, plan.signedUp)}
          </AppText>
          <AppText variant="label" tone="ink2" numeric>
            {status}
          </AppText>
        </View>
      </View>
      <Button
        label={plan.status === 'draft' ? s.run : s.view}
        variant={plan.status === 'draft' ? 'primary' : 'secondary'}
        size="md"
        fullWidth
        onPress={() => router.push('/rebalance')}
      />
    </Card>
  );
}
