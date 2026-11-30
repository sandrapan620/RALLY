import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';
import type { Plan } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';
import { DonutChart } from './DonutChart';

const s = strings.dashboard.attendanceCard;

function LegendRow({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="h-3 w-3 rounded-pill" style={{ backgroundColor: color }} />
      <AppText tone="ink2" className="flex-1">
        {label}
      </AppText>
      <AppText variant="headline" numeric>
        {value}
      </AppText>
    </View>
  );
}

/** Manager Dashboard: who checked in, as a ring, with one tap to reallocate. */
export function AttendanceCard({ plan }: { plan: Plan }) {
  const missing = plan.signedUp - plan.checkedIn;

  return (
    <Card className="gap-4">
      <AppText variant="headline" accessibilityRole="header">
        {s.title}
      </AppText>
      <View className="flex-row items-center gap-5" accessible accessibilityLabel={s.a11y(plan.checkedIn, plan.signedUp)}>
        <DonutChart
          segments={[
            { value: plan.checkedIn, color: colors.success },
            { value: missing, color: colors.warn },
          ]}
        >
          <AppText variant="title2" numeric>
            {s.ratio(plan.checkedIn, plan.signedUp)}
          </AppText>
        </DonutChart>
        <View className="flex-1 gap-3">
          <LegendRow color={colors.success} label={s.checkedIn} value={plan.checkedIn} />
          <LegendRow color={colors.warn} label={s.notHere} value={missing} />
        </View>
      </View>
      <Button
        label={plan.status === 'draft' ? s.reallocate : s.view}
        variant={plan.status === 'draft' ? 'primary' : 'secondary'}
        fullWidth
        onPress={() => router.push('/rebalance')}
      />
    </Card>
  );
}
