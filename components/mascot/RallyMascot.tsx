import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { useReducedMotion } from '@/components/ui/useReducedMotion';

const idleStar = require('../../assets/mascot/rally-star-idle.png');
const celebratingStar = require('../../assets/mascot/rally-star-celebrate.png');

type RallyMascotProps = {
  size: number;
  mood?: 'idle' | 'celebrate';
  motion?: 'float' | 'pulse';
};

/** Decorative RALLY character: subtle motion, paused when Reduce Motion is enabled. */
export function RallyMascot({ size, mood = 'idle', motion = 'float' }: RallyMascotProps) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.stopAnimation();
    progress.setValue(0);
    if (reducedMotion) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: motion === 'float' ? 1500 : 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: motion === 'float' ? 1500 : 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [motion, progress, reducedMotion]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: motion === 'float' ? [0, -4] : [0, 0],
  });
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: motion === 'pulse' ? [1, 1.06] : [1, 1],
  });

  return (
    <Animated.Image
      source={mood === 'celebrate' ? celebratingStar : idleStar}
      resizeMode="contain"
      style={{ width: size, height: size, transform: [{ translateY }, { scale }] }}
      accessible={false}
    />
  );
}
