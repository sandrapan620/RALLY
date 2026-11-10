import { View } from 'react-native';

import { strings } from '@/lib/strings';
import { severity as severityTokens, type Severity } from '@/lib/theme';
import { AppText } from './AppText';

export type SeverityChipProps = {
  severity: Severity;
  /** Volunteer-reported severity is provisional until a manager confirms it. */
  provisional?: boolean;
};

/** Incident severity: glyph + word + color, never color alone. */
export function SeverityChip({ severity, provisional = false }: SeverityChipProps) {
  const t = severityTokens[severity];
  const label = strings.ui.severity[severity];
  return (
    <View
      className={`min-h-[32px] flex-row items-center gap-1.5 self-start rounded-pill px-3 ${provisional ? 'border border-dashed' : ''}`}
      style={{ backgroundColor: t.bg, borderColor: t.fg }}
      accessible
      accessibilityLabel={strings.ui.severityA11y(label)}
    >
      <AppText variant="caption" style={{ color: t.fg }} importantForAccessibility="no">
        {t.glyph}
      </AppText>
      <AppText variant="label" className="font-body-semibold" style={{ color: t.fg }}>
        {label}
      </AppText>
    </View>
  );
}
