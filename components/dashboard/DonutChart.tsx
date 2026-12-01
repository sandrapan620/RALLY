import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

export type DonutSegment = { value: number; color: string };

type DonutChartProps = {
  segments: DonutSegment[];
  size?: number;
  stroke?: number;
  /** Space between segments, in px along the ring. */
  gap?: number;
  /** Shown in the middle of the ring. */
  children?: ReactNode;
};

/** Ring chart with rounded, separated segments, drawn clockwise from 12 o'clock. Decorative: label the parent. */
export function DonutChart({ segments, size = 136, stroke = 18, gap = 6, children }: DonutChartProps) {
  const r = (size - stroke) / 2;
  const c = size / 2;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  const shown = segments.filter((seg) => seg.value > 0);
  // Round caps add half the stroke at each end, so trim that from each dash.
  const trim = shown.length > 1 ? gap + stroke : 0;

  const lengths = shown.map((seg) => (total > 0 ? (seg.value / total) * circumference : 0));
  const arcs = shown.map((seg, i) => {
    const start = lengths.slice(0, i).reduce((sum, l) => sum + l, 0);
    return { color: seg.color, dash: Math.max(lengths[i] - trim, 0.01), offset: start + trim / 2 };
  });

  return (
    <View style={{ width: size, height: size }} importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${c}, ${c}`}>
          {arcs.map((arc, i) => (
            <Circle
              key={i}
              cx={c}
              cy={c}
              r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeLinecap={shown.length > 1 ? 'round' : 'butt'}
              strokeDasharray={`${arc.dash} ${circumference}`}
              strokeDashoffset={-arc.offset}
            />
          ))}
        </G>
      </Svg>
      <View className="absolute inset-0 items-center justify-center">{children}</View>
    </View>
  );
}
