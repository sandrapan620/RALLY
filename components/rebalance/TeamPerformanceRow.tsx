import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, Chip } from '@/components/ui';
import type { TeamPerformance } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance.performance;

/** One team on the manager Dashboard: critical coverage, helpers moved, suggested award. Teams only. */
export function TeamPerformanceRow({ team }: { team: TeamPerformance }) {
  const moved = team.helpersIn > 0 ? s.helpersIn(team.helpersIn) : team.helpersOut > 0 ? s.helpersOut(team.helpersOut) : null;
  return (
    <View className="gap-2 rounded-tile border border-line bg-surface px-4 py-3">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <AppText variant="bodyStrong">{team.name}</AppText>
          <AppText variant="label" tone="ink2" numeric>
            {s.covered(team.criticalCovered, team.criticalPosts)}
            {moved ? ` · ${moved}` : ''}
          </AppText>
        </View>
        {team.suggestedAward ? (
          <Button
            label={s.award}
            size="md"
            variant="accent"
            onPress={() => router.push({ pathname: '/rebalance/award/[teamId]', params: { teamId: team.teamId } })}
            accessibilityLabel={s.awardA11y(team.name)}
          />
        ) : null}
      </View>
      {team.suggestedAward ? <Chip label={s.suggested(team.suggestedAward)} tone="points" glyph="★" /> : null}
      {team.awarded > 0 ? <Chip label={s.awarded(team.awarded)} tone="points" glyph="✓" /> : null}
    </View>
  );
}
