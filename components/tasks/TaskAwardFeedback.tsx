import { useCallback, useEffect, useRef, useState } from 'react';
import { IconCircleCheckFilled } from '@tabler/icons-react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Animated, Image, Modal, View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';
import { useReducedMotion } from '@/components/ui/useReducedMotion';
import { subscribeTaskPointAwards, type PointAwardEvent } from '@/lib/pointsCelebration';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.preview.tasks;
const happyStar = require('../../assets/mascot/rally-star-celebrate.png');

/**
 * Shared by the Tasks list and task details. A saved task award first produces a
 * lightweight on-screen +points animation, then an optional trip to Points.
 * The Points celebration stays pending even if the volunteer chooses "later".
 */
export function TaskAwardFeedback() {
  const router = useRouter();
  const [award, setAward] = useState<PointAwardEvent | null>(null);
  const [promptVisible, setPromptVisible] = useState(false);
  const rise = useRef(new Animated.Value(0)).current;
  const reducedMotion = useReducedMotion();

  useFocusEffect(useCallback(() => subscribeTaskPointAwards((event) => {
    setPromptVisible(false);
    setAward(event);
  }), []));

  useEffect(() => {
    if (!award) return;
    rise.stopAnimation();
    rise.setValue(reducedMotion ? 1 : 0);
    if (!reducedMotion) {
      Animated.timing(rise, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    }
    const timer = setTimeout(() => setPromptVisible(true), reducedMotion ? 200 : 750);
    return () => {
      clearTimeout(timer);
      rise.stopAnimation();
    };
  }, [award, reducedMotion, rise]);

  const close = () => {
    setPromptVisible(false);
    setAward(null);
  };
  const viewPoints = () => {
    close();
    // Let the native modal dismiss before navigating (important on iOS).
    setTimeout(() => router.navigate('/(volunteer)/points'), 300);
  };

  return (
    <>
      {award && !promptVisible ? (
        <View pointerEvents="none" className="absolute right-5 top-20 z-10">
          <Animated.View style={{
            opacity: rise,
            transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [18, -18] }) }],
          }}>
            <View className="flex-row items-center gap-2 rounded-pill bg-pointsSoft px-4 py-3">
              <IconCircleCheckFilled color={colors.success} size={24} />
              <AppText variant="headline" numeric>{s.rewardEarned(award.points)}</AppText>
            </View>
          </Animated.View>
        </View>
      ) : null}

      <Modal
        transparent
        animationType={reducedMotion ? 'none' : 'fade'}
        visible={promptVisible}
        onRequestClose={close}
      >
        <View className="flex-1 items-center justify-center bg-ink/40 px-6">
          <View style={{ width: '100%', maxWidth: 340, alignSelf: 'center' }}>
            <Card className="w-full items-center gap-3 px-5 py-6" accessibilityViewIsModal>
              <Image
                source={happyStar}
                resizeMode="contain"
                style={{ width: 96, height: 96 }}
                accessible={false}
              />
              <AppText variant="title2" accessibilityRole="header">{s.rewardTitle}</AppText>
              <AppText variant="headline" numeric>{s.rewardEarned(award?.points ?? 0)}</AppText>
              <AppText className="text-center" tone="ink2">{s.rewardBody}</AppText>
              <View className="w-full gap-2 pt-2">
                <Button label={s.rewardViewPoints} onPress={viewPoints} fullWidth />
                <Button label={s.rewardLater} variant="ghost" onPress={close} fullWidth />
              </View>
            </Card>
          </View>
        </View>
      </Modal>
    </>
  );
}
