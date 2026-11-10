import { useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { motion } from '@/lib/theme';
import { useReducedMotion } from './useReducedMotion';

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  /** Scale while pressed. Defaults to 0.97 (buttons); use motion.press.iconScale for icons. */
  pressedScale?: number;
  className?: string;
  /** Style for the outer animated wrapper (margins, flex, width). */
  wrapperStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
};

/**
 * Base touchable for the design system: responds on press-in (not release)
 * with a quick scale-down, per the apple-design press-feedback rule.
 * Layout/visual classes go on `className`; outer spacing on `wrapperStyle`.
 */
export function PressableScale({
  pressedScale = motion.press.scale,
  className,
  wrapperStyle,
  style,
  onPressIn,
  onPressOut,
  disabled,
  children,
  ...rest
}: PressableScaleProps) {
  // useState (not useRef) so the Animated.Value is created once without reading a ref during render.
  const [scale] = useState(() => new Animated.Value(1));
  const reduced = useReducedMotion();

  const animateTo = (toValue: number) => {
    if (reduced) return;
    Animated.timing(scale, {
      toValue,
      duration: motion.press.durationMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const handlePressIn = (e: GestureResponderEvent) => {
    animateTo(pressedScale);
    onPressIn?.(e);
  };
  const handlePressOut = (e: GestureResponderEvent) => {
    animateTo(1);
    onPressOut?.(e);
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, wrapperStyle]}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        hitSlop={rest.hitSlop ?? 8}
        className={className}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
