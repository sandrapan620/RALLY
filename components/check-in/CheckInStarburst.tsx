import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import { useReducedMotion } from '@/components/ui/useReducedMotion';
import { colors } from '@/lib/theme';

// Reuse the exact glossy mascot asset from task completion and Points.
const happyStar = require('../../assets/mascot/rally-star-celebrate.png');

type Props = { points: number; onFinished: () => void };

const PARTICLES = [
  { dx: -62, dy: -32, size: 20 },
  { dx: 61, dy: -28, size: 22 },
  { dx: -3, dy: -54, size: 18 },
  { dx: 48, dy: 18, size: 16 },
] as const;

/** Small glossy RALLY-star burst after check-in; no modal or navigation. */
export function CheckInStarburst({ points, onFinished }: Props) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    if (reducedMotion) {
      const timer = setTimeout(onFinished, 1200);
      return () => clearTimeout(timer);
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 1450,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) onFinished();
    });
    return () => animation.stop();
  }, [onFinished, progress, reducedMotion]);

  const opacity = reducedMotion ? 1 : progress.interpolate({
    inputRange: [0, 0.12, 0.77, 1],
    outputRange: [0, 1, 1, 0],
  });
  const scale = reducedMotion ? 1 : progress.interpolate({
    inputRange: [0, 0.26, 0.6, 1],
    outputRange: [0.65, 1.12, 1, 0.98],
  });
  const particleOpacity = reducedMotion ? 1 : progress.interpolate({
    inputRange: [0, 0.12, 0.26, 0.8, 1],
    outputRange: [0, 0, 1, 1, 0],
  });

  return (
    <View pointerEvents="none" style={styles.overlay} accessibilityLiveRegion="polite">
      <Animated.View
        style={[styles.burst, { opacity, transform: [{ scale }] }]}
        accessible
        accessibilityLabel={`Checked in! Plus ${points} points.`}
      >
        {PARTICLES.map(({ dx, dy, size }, index) => {
          const translateX = reducedMotion ? dx : progress.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0, dx, dx * 1.1],
          });
          const translateY = reducedMotion ? dy : progress.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0, dy, dy * 1.1],
          });
          return (
            <Animated.View
              key={index}
              style={[styles.particle, {
                width: size,
                height: size,
                opacity: particleOpacity,
                transform: [{ translateX }, { translateY }],
              }]}
            >
              <Image
                source={happyStar}
                resizeMode="contain"
                style={{ width: size, height: size }}
                accessible={false}
              />
            </Animated.View>
          );
        })}
        <Image source={happyStar} resizeMode="contain" style={styles.mainStar} accessible={false} />
        <View style={styles.pill}>
          <Text style={styles.points}>+{points} points!</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  burst: {
    width: 190,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainStar: {
    position: 'absolute',
    top: 22,
    width: 92,
    height: 92,
  },
  particle: {
    position: 'absolute',
    top: 62,
    left: 86,
  },
  pill: {
    position: 'absolute',
    bottom: 4,
    backgroundColor: colors.pointsSoft,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  points: { color: colors.ink, fontSize: 17, fontWeight: '700' },
});
