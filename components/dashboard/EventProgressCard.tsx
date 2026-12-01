import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import type { GroupProgress } from '@/lib/mock/dashboard';
import { strings } from '@/lib/strings';
import { ProgressBar } from './ProgressBar';

const s = strings.dashboard.eventProgress;

const percent = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100));

/** Manager Dashboard: task progress for the whole event, then one bar per team. */
export function EventProgressCard({ groups }: { groups: GroupProgress[] }) {
  const done = groups.reduce((sum, g) => sum + g.done, 0);
  const total = groups.reduce((sum, g) => sum + g.total, 0);
  const overall = percent(done, total);

  return (
    <Card className="gap-4">
      <AppText variant="headline" accessibilityRole="header">
        {s.title}
      </AppText>
      <View className="gap-3" accessible accessibilityLabel={s.a11y(s.overall, overall)}>
        <AppText variant="title1" numeric>
          {s.pct(overall)}
        </AppText>
        <ProgressBar pct={overall} size="lg" />
      </View>
      <View className="gap-4 border-t border-line pt-4">
        {groups.map((g) => {
          const pct = percent(g.done, g.total);
          return (
            <View key={g.groupId} className="gap-2" accessible accessibilityLabel={s.a11y(g.groupName, pct)}>
              <View className="flex-row items-center justify-between gap-3">
                <AppText variant="bodyStrong" className="flex-1">
                  {g.groupName}
                </AppText>
                <AppText variant="label" tone="ink2" numeric>
                  {s.pct(pct)}
                </AppText>
              </View>
              <ProgressBar pct={pct} />
            </View>
          );
        })}
      </View>
    </Card>
  );
}
