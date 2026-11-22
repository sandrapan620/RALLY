import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { colors, fonts } from './theme';

type TabScreenOptions = NonNullable<ComponentProps<typeof Tabs>['screenOptions']>;

/**
 * Shared tab-bar look for the three role layouts, using design tokens.
 * Icons are set per screen with tabIcon() from components/TabIcon.tsx.
 */
export const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.ink2,
  tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
  tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 12 },
} satisfies TabScreenOptions;
