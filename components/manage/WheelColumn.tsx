import { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { AppText } from '@/components/ui';

/** Row height: also the touch target for tapping a value, so keep it ≥ 48. */
export const WHEEL_ITEM_HEIGHT = 48;
/** Rows in view; the middle one is the selection. */
export const WHEEL_VISIBLE_ROWS = 5;
const PAD = WHEEL_ITEM_HEIGHT * Math.floor(WHEEL_VISIBLE_ROWS / 2);
/** Wait this long after the last scroll event before picking the centered row. */
const SETTLE_MS = 120;

type WheelColumnProps = {
  labels: string[];
  index: number;
  onChange: (index: number) => void;
  /** What the column picks, e.g. "Hour". Screen readers adjust it with swipe up/down. */
  accessibilityLabel: string;
};

/**
 * One scrolling column of an iOS-style wheel picker, built on ScrollView so it
 * works on phones and on web. Scroll or tap a row; when scrolling stops, the
 * row in the middle becomes the value.
 */
export function WheelColumn({ labels, index, onChange, accessibilityLabel }: WheelColumnProps) {
  const ref = useRef<ScrollViewInstance>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Latest value, read when scrolling settles (the timeout outlives this render).
  const current = useRef(index);
  const last = labels.length - 1;

  useEffect(() => {
    current.current = index;
    ref.current?.scrollTo({ y: index * WHEEL_ITEM_HEIGHT, animated: true });
  }, [index]);

  useEffect(
    () => () => {
      if (settle.current) clearTimeout(settle.current);
    },
    [],
  );

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const next = Math.min(last, Math.max(0, Math.round(y / WHEEL_ITEM_HEIGHT)));
      if (next !== current.current) onChange(next);
      // Same value: just snap back to the middle of the row.
      else ref.current?.scrollTo({ y: next * WHEEL_ITEM_HEIGHT, animated: true });
    }, SETTLE_MS);
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: labels[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment') onChange(Math.min(last, index + 1));
        if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(0, index - 1));
      }}
      className="w-16"
      style={{ height: WHEEL_ITEM_HEIGHT * WHEEL_VISIBLE_ROWS }}
    >
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={WHEEL_ITEM_HEIGHT}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={onScroll}
        onLayout={() => ref.current?.scrollTo({ y: index * WHEEL_ITEM_HEIGHT, animated: false })}
        contentContainerStyle={{ paddingVertical: PAD }}
        nestedScrollEnabled
      >
        {labels.map((label, i) => (
          <Pressable
            key={label}
            onPress={() => onChange(i)}
            accessibilityRole="button"
            accessibilityLabel={label}
            className="items-center justify-center"
            style={{ height: WHEEL_ITEM_HEIGHT }}
          >
            <AppText variant={i === index ? 'headline' : 'body'} tone={i === index ? 'ink' : 'ink2'} numeric>
              {label}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
