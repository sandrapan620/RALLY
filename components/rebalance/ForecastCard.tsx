import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import type { Plan } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance;

/**
 * Station forecast (teams only, never people) and how the forecast has
 * improved week by week as check-ins come in.
 */
export function ForecastCard({ plan }: { plan: Plan }) {
  return (
    <Card>
      <AppText variant="headline" accessibilityRole="header">
        {s.forecastTitle}
      </AppText>
      {plan.forecast.map((row) => (
        <View key={row.teamId} className="flex-row items-center justify-between gap-3 border-b border-line py-2">
          <View className="flex-1">
            <AppText variant="bodyStrong">{row.teamName}</AppText>
            <AppText variant="label" tone="ink2" numeric>
              {s.forecastRange(row.low, row.high, row.signedUp)}
              {row.driver ? ` · ${s.drivers[row.driver]}` : ''}
            </AppText>
          </View>
          <AppText variant="bodyStrong" numeric>
            {s.forecastActual(row.actual)}
          </AppText>
        </View>
      ))}
      <AppText variant="label" tone="ink2">
        {s.fairness}
      </AppText>

      <AppText variant="headline" accessibilityRole="header" className="pt-2">
        {s.learningTitle}
      </AppText>
      {plan.accuracy.map((week) => (
        <View key={week.week} className="flex-row items-center justify-between gap-3 py-1">
          <AppText variant="label" className="w-16">
            {s.week(week.week)}
          </AppText>
          <AppText variant="label" tone="ink2" numeric className="flex-1">
            {s.weekRow(week.predicted, week.actual)}
          </AppText>
          <AppText variant="label" numeric className="font-body-semibold">
            {s.off(Math.abs(week.predicted - week.actual))}
          </AppText>
        </View>
      ))}
      <AppText variant="caption" tone="ink2">
        {s.simulated}
      </AppText>
    </Card>
  );
}
