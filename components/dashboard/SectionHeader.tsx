import { View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { strings } from '@/lib/strings';

type SectionHeaderProps = {
  title: string;
  /** Optional count shown after the title, e.g. "Open incidents · 3". */
  count?: number;
  onSeeAll?: () => void;
};

/** Dashboard section title with an optional "See all" link on the right. */
export function SectionHeader({ title, count, onSeeAll }: SectionHeaderProps) {
  return (
    <View className="min-h-touch flex-row items-center justify-between gap-3">
      <AppText variant="title2" accessibilityRole="header" className="flex-1">
        {count !== undefined ? strings.dashboard.sectionCount(title, count) : title}
      </AppText>
      {onSeeAll ? <Button label={strings.dashboard.seeAll} variant="ghost" size="md" onPress={onSeeAll} /> : null}
    </View>
  );
}
