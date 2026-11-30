import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import type { PlannedMove } from '@/lib/mock/reallocation';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.rebalance;

/** Height per person moved, and the space between nodes on one side. */
const UNIT = 16;
const GAP = 16;
const NODE_W = 8;
const LABEL_W = 108;

type Node = { key: string; label: string; count: number; y: number; h: number };

function layout(groups: Map<string, { label: string; count: number }>, height: number): Node[] {
  const total = [...groups.values()].reduce((sum, g) => sum + g.count * UNIT, 0) + GAP * (groups.size - 1);
  let y = (height - total) / 2;
  return [...groups].map(([key, g]) => {
    const node = { key, label: g.label, count: g.count, y, h: g.count * UNIT };
    y += node.h + GAP;
    return node;
  });
}

function tally(moves: PlannedMove[], key: (m: PlannedMove) => string, label: (m: PlannedMove) => string) {
  const groups = new Map<string, { label: string; count: number }>();
  for (const m of moves) {
    const g = groups.get(key(m)) ?? { label: label(m), count: 0 };
    groups.set(key(m), { ...g, count: g.count + 1 });
  }
  return groups;
}

/**
 * Proposed moves as a flow: teams giving people on the left, the stations
 * they cover on the right, band width = people moved.
 */
export function MoveFlow({ moves }: { moves: PlannedMove[] }) {
  const [width, setWidth] = useState(0);

  const sources = tally(moves, (m) => m.fromTeamId, (m) => m.fromTeamName);
  const targets = tally(moves, (m) => m.toStationId, (m) => m.toStationName);
  const side = (g: Map<string, { count: number }>) =>
    [...g.values()].reduce((sum, x) => sum + x.count * UNIT, 0) + GAP * (g.size - 1);
  const height = Math.max(side(sources), side(targets));
  const left = layout(sources, height);
  const right = layout(targets, height);

  // One band per (team → station) pair, stacked inside each node.
  const pairs = tally(moves, (m) => `${m.fromTeamId}|${m.toStationId}`, () => '');
  const usedL = new Map<string, number>();
  const usedR = new Map<string, number>();
  const bands = [...pairs].map(([key, { count }]) => {
    const [from, to] = key.split('|');
    const l = left.find((n) => n.key === from);
    const r = right.find((n) => n.key === to);
    const y0 = (l?.y ?? 0) + (usedL.get(from) ?? 0);
    const t0 = (r?.y ?? 0) + (usedR.get(to) ?? 0);
    usedL.set(from, (usedL.get(from) ?? 0) + count * UNIT);
    usedR.set(to, (usedR.get(to) ?? 0) + count * UNIT);
    return { key, y0, y1: y0 + count * UNIT, t0, t1: t0 + count * UNIT };
  });

  const summary = [...pairs]
    .map(([key, { count }]) => {
      const [from, to] = key.split('|');
      return s.flowPart(sources.get(from)?.label ?? '', count, targets.get(to)?.label ?? '');
    })
    .join(', ');

  const w = width;
  const mid = w / 2;

  return (
    <View className="flex-row" style={{ height }} accessible accessibilityLabel={s.flowA11y(summary)}>
      <View style={{ width: LABEL_W }}>
        {left.map((n) => (
          <View key={n.key} className="absolute left-0 right-2 justify-center" style={{ top: n.y, height: n.h }}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {n.label}
            </AppText>
            <AppText variant="label" tone="ink2" numeric>
              {n.count}
            </AppText>
          </View>
        ))}
      </View>
      <View className="flex-1" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {w > 0 ? (
          <Svg width={w} height={height}>
            {bands.map((b) => (
              <Path
                key={b.key}
                d={`M${NODE_W},${b.y0} C${mid},${b.y0} ${mid},${b.t0} ${w - NODE_W},${b.t0} L${w - NODE_W},${b.t1} C${mid},${b.t1} ${mid},${b.y1} ${NODE_W},${b.y1} Z`}
                fill={colors.accent}
                fillOpacity={0.3}
              />
            ))}
            {left.map((n) => (
              <Rect key={n.key} x={0} y={n.y} width={NODE_W} height={n.h} rx={4} fill={colors.info} />
            ))}
            {right.map((n) => (
              <Rect key={n.key} x={w - NODE_W} y={n.y} width={NODE_W} height={n.h} rx={4} fill={colors.success} />
            ))}
          </Svg>
        ) : null}
      </View>
      <View style={{ width: LABEL_W }}>
        {right.map((n) => (
          <View key={n.key} className="absolute left-2 right-0 justify-center" style={{ top: n.y, height: n.h }}>
            <AppText variant="bodyStrong" numberOfLines={2}>
              {n.label}
            </AppText>
            <AppText variant="label" tone="success" numeric className="font-body-semibold">
              {s.moveIn(n.count)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
