import { IconStarFilled } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors } from '@/lib/theme';

type PointsStarProps = {
  points: number;
  /** `sm` on task rows, `lg` for the balance on Home. */
  size?: 'sm' | 'lg';
};

/**
 * A number of points inside a filled yellow star (yellow = points). The number
 * is dark text, so it stays readable; yellow on white is too faint for an outline.
 * Decorative for screen readers: the parent's label should say the points.
 */
export function PointsStar({ points, size = 'sm' }: PointsStarProps) {
  const lg = size === 'lg';
  const box = lg ? 'h-20 w-20' : 'h-12 w-12';
  return (
    <View className={`items-center justify-center ${box}`} importantForAccessibility="no-hide-descendants">
      <IconStarFilled color={colors.points} size={lg ? 80 : 48} />
      {/* Nudged down: a star's visual center sits below its box center. */}
      <View className={`absolute inset-0 items-center justify-center ${lg ? 'pt-2' : 'pt-1'}`}>
        <AppText variant={lg ? 'headline' : 'caption'} numeric className="font-body-semibold">
          {points}
        </AppText>
      </View>
    </View>
  );
}
