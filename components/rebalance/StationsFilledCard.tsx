import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import type { Plan } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance.filled;

function StatRow({ pct, label, gain }: { pct: number; label: string; gain?: number }) {
  return (
    <View className="min-h-[64px] flex-row items-center gap-3 rounded-tile border border-line bg-surface2 px-4">
      <AppText variant="title1" numeric>
        {s.pct(pct)}
      </AppText>
      {gain ? (
        <AppText variant="label" tone="success" numeric className="font-body-semibold">
          {s.gain(gain)}
        </AppText>
      ) : null}
      <AppText tone="ink2" className="flex-1 text-right">
        {label}
      </AppText>
    </View>
  );
}

/** Rebalance: share of critical posts staffed before and after the moves. */
export function StationsFilledCard({ plan }: { plan: Plan }) {
  // Rounded down, so coverage is never overstated (60 of 62 shows 96%, not 97%).
  const pct = (n: number) => (plan.criticalPosts === 0 ? 100 : Math.floor((n / plan.criticalPosts) * 100));
  const before = pct(plan.criticalFilledBefore);
  const after = pct(plan.criticalFilledAfter);

  return (
    <Card className="gap-3">
      <AppText variant="headline" accessibilityRole="header">
        {s.title}
      </AppText>
      <View className="gap-2" accessible accessibilityLabel={s.a11y(before, after)}>
        <StatRow pct={before} label={s.before} />
        <StatRow pct={after} label={s.after} gain={after - before} />
      </View>
    </Card>
  );
}
