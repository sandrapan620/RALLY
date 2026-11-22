import { IconChevronRight } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

type DemoPageRowProps = {
  number: number;
  title: string;
  body: string;
  onPress: () => void;
};

/** One numbered row on the demo launcher: step number, page name, what it shows. */
export function DemoPageRow({ number, title, body, onPress }: DemoPageRowProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={strings.demo.openPage(title)}
      className="min-h-[76px] flex-row items-center gap-3 rounded-tile bg-surface p-3"
    >
      <View className="h-12 w-12 items-center justify-center rounded-input bg-accentSoft">
        <AppText variant="headline" numeric importantForAccessibility="no">
          {number}
        </AppText>
      </View>
      <View className="flex-1 gap-1">
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="label" tone="ink2">
          {body}
        </AppText>
      </View>
      <IconChevronRight size={22} color={colors.ink2} />
    </PressableScale>
  );
}
