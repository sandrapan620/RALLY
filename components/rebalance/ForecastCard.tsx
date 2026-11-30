import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import type { Plan } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance;
const BAR_MAX = 72;

const pct = (n: number, total: number) => `${total === 0 ? 0 : Math.min(100, (n / total) * 100)}%` as const;

/**
 * Station forecast as range bars (teams only, never people): the shaded band
 * is the forecast, the dot is who checked in. Then forecast error by week,
 * shrinking as check-ins come in.
 */
export function ForecastCard({ plan }: { plan: Plan }) {
  const maxOff = Math.max(1, ...plan.accuracy.map((w) => Math.abs(w.predicted - w.actual)));

  return (
    <Card className="gap-4">
      <View className="flex-row items-center justify-between gap-3">
        <AppText variant="headline" accessibilityRole="header">
          {s.forecastTitle}
        </AppText>
        <View className="flex-row items-center gap-3" importantForAccessibility="no-hide-descendants">
          <View className="flex-row items-center gap-1.5">
            <View className="h-3 w-5 rounded-pill border border-accent bg-accentSoft" />
            <AppText variant="caption" tone="ink2">
              {s.legend.forecast}
            </AppText>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="h-3 w-3 rounded-pill bg-success" />
            <AppText variant="caption" tone="ink2">
              {s.legend.here}
            </AppText>
          </View>
        </View>
      </View>

      {plan.forecast.map((row) => (
        <View
          key={row.teamId}
          className="gap-2"
          accessible
          accessibilityLabel={s.forecastA11y(row.teamName, row.low, row.high, row.signedUp, row.actual)}
        >
          <View className="flex-row items-center justify-between gap-3">
            <AppText variant="bodyStrong" className="flex-1">
              {row.teamName}
            </AppText>
            <AppText variant="label" tone="ink2" numeric>
              {s.forecastRange(row.low, row.high)}
            </AppText>
          </View>
          <View className="h-4 justify-center">
            <View className="h-2 rounded-pill bg-surface2" />
            <View
              className="absolute h-4 rounded-pill border border-accent bg-accentSoft"
              style={{ left: pct(row.low, row.signedUp), width: pct(row.high - row.low, row.signedUp) }}
            />
            <View
              className="absolute h-4 w-4 rounded-pill border-2 border-surface bg-success"
              style={{ left: pct(row.actual, row.signedUp), marginLeft: -8 }}
            />
          </View>
        </View>
      ))}

      <View className="gap-3 border-t border-line pt-4">
        <AppText variant="headline" accessibilityRole="header">
          {s.learningTitle}
        </AppText>
        <View className="flex-row items-end gap-3" style={{ height: BAR_MAX + 48 }}>
          {plan.accuracy.map((week) => {
            const off = Math.abs(week.predicted - week.actual);
            return (
              <View
                key={week.week}
                className="flex-1 items-center justify-end gap-1"
                accessible
                accessibilityLabel={s.learningA11y(week.week, week.predicted, week.actual)}
              >
                <AppText variant="label" numeric className="font-body-semibold">
                  {s.off(off)}
                </AppText>
                <View
                  className="w-full rounded-t-[10px] bg-accent"
                  style={{ height: Math.max(4, (off / maxOff) * BAR_MAX) }}
                />
                <AppText variant="caption" tone="ink2">
                  {s.weekShort(week.week)}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>

      <AppText variant="caption" tone="ink2">
        {s.simulated}
      </AppText>
    </Card>
  );
}
