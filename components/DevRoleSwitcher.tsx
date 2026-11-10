import { Pressable, Text, View } from 'react-native';

import { setPreviewRole, type PreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

const roles: PreviewRole[] = ['volunteer', 'lead', 'manager'];

/** TEMPORARY (FE-01): lets the team open each role's tabs before sign-in exists. */
export function DevRoleSwitcher() {
  return (
    <View className="mt-6 gap-3">
      <Text className="text-lg font-semibold text-black">{strings.placeholder.devNavTitle}</Text>
      <Text className="text-base text-neutral-600">{strings.placeholder.devNavHint}</Text>
      {roles.map((role) => (
        <Pressable
          key={role}
          onPress={() => setPreviewRole(role)}
          accessibilityRole="button"
          accessibilityLabel={strings.a11y.openRole(strings.roles[role])}
          className="min-h-[48px] items-center justify-center rounded-full bg-black px-6 active:opacity-80"
        >
          <Text className="text-base font-semibold text-white">{strings.roles[role]}</Text>
        </Pressable>
      ))}
    </View>
  );
}
