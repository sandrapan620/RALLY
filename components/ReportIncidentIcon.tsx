import { IconAlertTriangle } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { colors } from '@/lib/theme';

type ReportIncidentIconProps = {
  /** `lg` for the floating button on tabs, `sm` for the header. */
  size?: 'lg' | 'sm';
};

/**
 * The incident icon: a white Tabler alert triangle on a red circle, the same icon
 * as the manager's Incidents tab. Red is reserved for incidents.
 */
export function ReportIncidentIcon({ size = 'lg' }: ReportIncidentIconProps) {
  const lg = size === 'lg';
  return (
    <View
      className={`items-center justify-center rounded-pill bg-danger ${lg ? 'h-14 w-14' : 'h-8 w-8'}`}
      importantForAccessibility="no-hide-descendants"
    >
      <IconAlertTriangle color={colors.onDanger} size={lg ? 28 : 18} strokeWidth={2} />
    </View>
  );
}
