import { IconPhoneCall } from '@tabler/icons-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.incidents.call911;

/**
 * "Call 911 first" for medical or safety reports at high or critical severity
 * (PRD 8.1). Shown above the rest of the form, before sending.
 *
 * PROTOTYPE: tapping Call 911 never dials. During user interviews a real call
 * must be impossible, so it explains what the real app would do instead.
 * The production build swaps this for Linking.openURL('tel:911').
 */
export function Call911Prompt() {
  const [tapped, setTapped] = useState(false);

  return (
    <View className="gap-3 rounded-card border-[2px] border-danger bg-dangerSoft p-4" accessibilityRole="alert">
      <AppText variant="headline" tone="danger">
        {s.title}
      </AppText>
      <Button
        label={s.action}
        variant="danger"
        icon={<IconPhoneCall color={colors.onDanger} size={20} strokeWidth={2} />}
        onPress={() => setTapped(true)}
        fullWidth
      />
      {tapped ? (
        <AppText variant="label" accessibilityLiveRegion="assertive">
          {s.prototypeNotice}
        </AppText>
      ) : null}
    </View>
  );
}
