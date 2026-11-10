import { View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { setPreviewRole, type PreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

const roles: PreviewRole[] = ['volunteer', 'lead', 'manager'];

/** TEMPORARY (FE-01): lets the team open each role's tabs before sign-in exists. */
export function DevRoleSwitcher() {
  return (
    <View className="mt-6 gap-3">
      <AppText variant="headline">{strings.placeholder.devNavTitle}</AppText>
      <AppText tone="ink2">{strings.placeholder.devNavHint}</AppText>
      {roles.map((role) => (
        <Button
          key={role}
          label={strings.roles[role]}
          onPress={() => setPreviewRole(role)}
          accessibilityLabel={strings.a11y.openRole(strings.roles[role])}
          fullWidth
        />
      ))}
    </View>
  );
}
