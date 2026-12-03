import { View } from 'react-native';

/**
 * Progress pill in the same sage green as "Checked in" on the Attendance ring.
 * `lg` sits in an outlined track, like a goal meter. Decorative: label the parent.
 */
export function ProgressBar({ pct, size = 'sm' }: { pct: number; size?: 'sm' | 'lg' }) {
  const width = `${Math.min(Math.max(pct, 0), 100)}%` as const;
  if (size === 'lg') {
    return (
      <View className="h-6 rounded-pill border border-line bg-surface p-1" importantForAccessibility="no">
        <View className="flex-1 overflow-hidden rounded-pill bg-surface2">
          <View className="h-full rounded-pill bg-accent" style={{ width }} />
        </View>
      </View>
    );
  }
  return (
    <View className="h-2.5 overflow-hidden rounded-pill bg-surface2" importantForAccessibility="no">
      <View className="h-full rounded-pill bg-accent" style={{ width }} />
    </View>
  );
}
