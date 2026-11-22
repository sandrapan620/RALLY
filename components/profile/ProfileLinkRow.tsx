import { IconChevronRight } from '@tabler/icons-react-native';

import { AppText, PressableScale } from '@/components/ui';
import { colors } from '@/lib/theme';

type ProfileLinkRowProps = { emoji: string; label: string; onPress: () => void };

/** One tappable row in Profile (Groups, Points). */
export function ProfileLinkRow({ emoji, label, onPress }: ProfileLinkRowProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="min-h-[56px] flex-row items-center gap-3 rounded-tile bg-surface px-4"
    >
      <AppText variant="title2" importantForAccessibility="no">
        {emoji}
      </AppText>
      <AppText variant="bodyStrong" className="flex-1">
        {label}
      </AppText>
      <IconChevronRight color={colors.ink2} size={22} />
    </PressableScale>
  );
}
