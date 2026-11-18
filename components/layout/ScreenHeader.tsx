import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui';

type ScreenHeaderProps = {
  title: string;
  /** One line under the title, e.g. today's date. */
  subtitle?: string;
  /** Optional control on the right (points star, New message button). */
  accessory?: ReactNode;
};

/**
 * Title block at the top of every tab screen, so titles line up across pages.
 * Place it first inside the screen's padded scroll container (`px-5 pt-4`, see
 * TAB_SCREEN_CONTENT). The title is top-aligned, so a tall accessory never
 * pushes it down.
 */
export function ScreenHeader({ title, subtitle, accessory }: ScreenHeaderProps) {
  return (
    <View className="flex-row items-start justify-between gap-3">
      <View className="flex-1 gap-1">
        <AppText variant="title1" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? <AppText tone="ink2">{subtitle}</AppText> : null}
      </View>
      {accessory}
    </View>
  );
}

/** Scroll container classes shared by tab screens: side padding, top spacing, room for the Report button. */
export const TAB_SCREEN_CONTENT = 'flex-grow gap-5 px-5 pb-24 pt-4';
