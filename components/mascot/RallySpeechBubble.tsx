import type { ReactNode } from 'react';
import { View } from 'react-native';

type RallySpeechBubbleProps = {
  children: ReactNode;
  variant?: 'offer' | 'points';
};

/** A little speech bubble from RALLY, with a tail aimed at the character. */
export function RallySpeechBubble({ children, variant = 'offer' }: RallySpeechBubbleProps) {
  const isPoints = variant === 'points';
  const fill = isPoints ? 'bg-pointsSoft' : 'bg-surface';

  return (
    <View className={`relative self-start rounded-card px-3 py-2 ${fill}`}>
      <View
        className={`absolute h-3 w-3 rotate-45 ${fill} ${isPoints ? '-top-1 left-4' : '-left-1 top-3'}`}
        importantForAccessibility="no"
      />
      {children}
    </View>
  );
}
