import { Pressable, Text } from 'react-native';

import { setPreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

/** TEMPORARY (FE-01): returns to the sign-in placeholder to pick another role. */
export function SignOutPreview() {
  return (
    <Pressable
      onPress={() => setPreviewRole(null)}
      accessibilityRole="button"
      accessibilityLabel={strings.a11y.goHome}
      className="mt-6 min-h-[48px] items-center justify-center rounded-full border border-black px-6 active:opacity-80"
    >
      <Text className="text-base font-semibold text-black">{strings.placeholder.switchRole}</Text>
    </Pressable>
  );
}
