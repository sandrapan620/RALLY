import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { useReducedMotion } from '@/components/ui/useReducedMotion';
import { strings } from '@/lib/strings';
import type { PointsCelebration } from '@/lib/pointsCelebration';

const s = strings.preview.points;

const idleStar = require('../../assets/mascot/rally-star-idle.png');
const celebratingStar = require('../../assets/mascot/rally-star-celebrate.png');

type PointsCompanionProps = {
  balance: number;
  /** Only set after a newly verified, positive point-ledger entry. */
  celebration: PointsCelebration | null;
};

/** A friendly, decorative points companion. Points remain readable as text. */
export function PointsCompanion({ balance, celebration }: PointsCompanionProps) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    scale.stopAnimation();
    scale.setValue(1);
    if (celebration === null || reducedMotion) return;

    const milestone = celebration.milestone !== null;
    const bounce = (height: number) => Animated.sequence([
      Animated.timing(scale, { toValue: height, duration: 180, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, damping: 9, stiffness: 210, mass: 1, useNativeDriver: true }),
    ]);
    const animation = milestone ? Animated.sequence([bounce(1.2), bounce(1.12)]) : bounce(1.1);
    animation.start();
    return () => animation.stop();
  }, [celebration, reducedMotion, scale]);

  // A visual-only milestone, not a badge, redemption mechanic, or server-side rule.
  const nextMilestone = (Math.floor(Math.max(balance, 0) / 50) + 1) * 50;
  const remaining = nextMilestone - balance;
  const progress = Math.max(0, Math.min(100, (balance / nextMilestone) * 100));

  return (
    <Card tone="highlight" className="gap-3 px-4 py-5">
      <View className="flex-row items-center justify-center gap-3">
        <View className="relative h-36 w-36 items-center justify-center" importantForAccessibility="no-hide-descendants">
          {celebration?.milestone !== null && celebration !== null ? (
            <View className="absolute inset-1 rounded-pill bg-pointsSoft" />
          ) : null}
          <Animated.Image
            source={celebration === null ? idleStar : celebratingStar}
            resizeMode="contain"
            style={{ width: 144, height: 144, transform: [{ scale }] }}
            accessible={false}
          />
          {celebration !== null ? (
            <View className="absolute right-0 top-0 rounded-pill bg-pointsSoft px-3 py-2">
              <AppText variant="headline" numeric>{s.amount(celebration.points)}</AppText>
            </View>
          ) : null}
        </View>

        <View className="flex-1 items-center gap-1">
          <AppText variant="label">{s.balanceLabel}</AppText>
          <AppText variant="display" numeric>{balance}</AppText>
          <AppText variant="headline">{s.balanceUnit}</AppText>
        </View>
      </View>

      {celebration?.milestone ? (
        <View className="items-center gap-1" accessibilityLiveRegion="polite">
          <AppText variant="headline">{s.milestoneTitle}</AppText>
          <AppText variant="body" tone="ink2" className="text-center">
            {s.milestoneCelebration(celebration.milestone)}
          </AppText>
        </View>
      ) : (
        <AppText variant="body" tone="ink2" className="text-center" accessibilityLiveRegion="polite">
          {celebration === null ? s.companionIdle : s.companionCelebration}
        </AppText>
      )}

      <View
        className="h-2 overflow-hidden rounded-pill bg-surface2"
        accessibilityRole="progressbar"
        accessibilityLabel={s.milestoneRemaining(remaining)}
        accessibilityValue={{ min: 0, max: nextMilestone, now: Math.max(0, balance) }}
      >
        <View className="h-full rounded-pill bg-primary" style={{ width: `${progress}%` }} />
      </View>
      <AppText variant="body" tone="ink2" className="text-center">
        {s.milestoneRemaining(remaining)}
      </AppText>
    </Card>
  );
}
