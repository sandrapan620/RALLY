import type { ComponentType } from 'react';
import type { ColorValue } from 'react-native';

type TablerIcon = ComponentType<{ color?: ColorValue; size?: number; strokeWidth?: number }>;

type TabBarIconArgs = { color: ColorValue; size: number; focused: boolean };

/**
 * `tabBarIcon` for a Tabler icon (https://tabler.io/icons). The tab bar passes the
 * theme's active / inactive color; the selected tab also gets a heavier stroke,
 * so the selection isn't shown by color alone.
 */
export function tabIcon(Icon: TablerIcon) {
  function TabBarIcon({ color, size, focused }: TabBarIconArgs) {
    return <Icon color={color} size={size} strokeWidth={focused ? 2.25 : 1.75} />;
  }
  return TabBarIcon;
}
