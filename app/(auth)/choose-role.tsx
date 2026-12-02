import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { RoleOptionRow } from '@/components/onboarding/RoleOptionRow';
import { setPreviewRole, type PreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

const roles: PreviewRole[] = ['volunteer', 'lead', 'manager'];

/**
 * DEMO: replaces sign-in for the pitch and the web build. Picking a role opens
 * that role's tabs with sample data; the root layout's Stack.Protected guards
 * swap the route groups. Sign out on Profile comes back to Welcome.
 */
export default function ChooseRole() {
  const s = strings.onboarding.chooseRole;

  return (
    <StepScreen title={s.title}>
      <View className="gap-3">
        {roles.map((role) => (
          <RoleOptionRow
            key={role}
            emoji={s.options[role].emoji}
            title={s.options[role].title}
            onPress={() => setPreviewRole(role)}
          />
        ))}
      </View>
    </StepScreen>
  );
}
