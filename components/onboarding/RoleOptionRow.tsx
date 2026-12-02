import { IconChevronRight } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

type RoleOptionRowProps = {
  emoji: string;
  title: string;
  onPress: () => void;
};

/** One role on the demo role picker. Tapping it opens that role's app. */
export function RoleOptionRow({ emoji, title, onPress }: RoleOptionRowProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={strings.onboarding.chooseRole.open(title)}
      className="min-h-[76px] flex-row items-center gap-4 rounded-tile bg-surface p-3"
    >
      <View className="h-12 w-12 items-center justify-center rounded-input bg-accentSoft">
        <AppText variant="title2" importantForAccessibility="no">
          {emoji}
        </AppText>
      </View>
      <AppText variant="headline" className="flex-1">
        {title}
      </AppText>
      <IconChevronRight size={22} color={colors.ink2} />
    </PressableScale>
  );
}
