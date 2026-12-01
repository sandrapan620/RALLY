import { View } from 'react-native';

import { AppText } from '@/components/ui';
import type { PlannedMove } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance;

/** One move: who, and from which team to which station. */
export function MoveRow({ move }: { move: PlannedMove }) {
  const route = s.route(move.fromTeamName, move.toStationName);
  return (
    <View
      className="min-h-touch flex-row items-center justify-between gap-3 border-b border-line py-2"
      accessible
      accessibilityLabel={s.moveA11y(move.name, move.fromTeamName, move.toStationName)}
    >
      <AppText variant="bodyStrong" className="flex-1">
        {move.name}
      </AppText>
      <AppText variant="label" tone="ink2">
        {route}
      </AppText>
    </View>
  );
}
