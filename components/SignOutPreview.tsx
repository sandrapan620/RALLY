import { View } from 'react-native';

import { Button } from '@/components/ui';
import { setPreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

/** TEMPORARY (FE-01): returns to the sign-in placeholder to pick another role. */
export function SignOutPreview() {
  return (
    <View className="mt-6">
      <Button
        label={strings.placeholder.switchRole}
        onPress={() => setPreviewRole(null)}
        variant="secondary"
        accessibilityLabel={strings.a11y.goHome}
        fullWidth
      />
    </View>
  );
}
