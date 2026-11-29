import { View } from 'react-native';

import { AppText, Chip, type ChipTone } from '@/components/ui';
import type { MoveStatus, PlannedMove } from '@/lib/mock/reallocation';
import type { MoveReason } from '@/lib/model/rebalance';
import { strings } from '@/lib/strings';

const s = strings.rebalance;

const statusLook: Record<MoveStatus, { tone: ChipTone; glyph: string }> = {
  proposed: { tone: 'neutral', glyph: '•' },
  waiting: { tone: 'warn', glyph: '◷' },
  approved: { tone: 'success', glyph: '✓' },
};

function statusLabel(move: PlannedMove): string {
  return move.status === 'waiting' ? s.moveStatus.waiting(move.toLeadName) : s.moveStatus[move.status];
}

function reasonLabel(reason: MoveReason, teamName: (id: string) => string): string {
  switch (reason.kind) {
    case 'prefers':
      return s.reasons.prefers(teamName(reason.teamId));
    case 'spare':
      return s.reasons.spare(teamName(reason.teamId), reason.count);
    case 'flex':
      return s.reasons.flex;
    case 'firstMove':
      return s.reasons.firstMove;
  }
}

type MoveRowProps = { move: PlannedMove; teamName: (id: string) => string };

/** One proposed move: who, from where to where, why, and its approval status. */
export function MoveRow({ move, teamName }: MoveRowProps) {
  const to = s.moveTo(teamName(move.toTeamId), move.toStationName);
  return (
    <View
      className="gap-2 rounded-tile border border-line bg-surface px-4 py-3"
      accessible
      accessibilityLabel={s.moveA11y(move.name, move.fromTeamName, to, statusLabel(move))}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <AppText variant="bodyStrong">{move.name}</AppText>
          <AppText variant="label" tone="ink2">
            {move.fromTeamName} → {to}
          </AppText>
        </View>
        <Chip label={statusLabel(move)} tone={statusLook[move.status].tone} glyph={statusLook[move.status].glyph} />
      </View>
      <View className="flex-row flex-wrap gap-1.5">
        {move.reasons.map((reason) => (
          <Chip key={reason.kind} label={reasonLabel(reason, teamName)} tone={reason.kind === 'flex' ? 'next' : 'neutral'} />
        ))}
      </View>
    </View>
  );
}
