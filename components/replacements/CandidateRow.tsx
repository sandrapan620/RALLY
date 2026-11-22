import { IconSquare, IconSquareCheckFilled } from '@tabler/icons-react-native';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import type { Candidate } from '@/lib/mock/replacements';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

type CandidateRowProps = {
  candidate: Candidate;
  selected: boolean;
  onToggle: () => void;
};

/** An eligible volunteer to ask, with a checkbox (✓ icon plus border, not color alone). */
export function CandidateRow({ candidate, selected, onToggle }: CandidateRowProps) {
  return (
    <PressableScale
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityLabel={strings.replacement.candidateA11y(candidate.name)}
      accessibilityState={{ checked: selected }}
      className={`min-h-[56px] flex-row items-center gap-3 rounded-tile border-[1.5px] px-4 py-2 ${
        selected ? 'border-primary bg-accentSoft' : 'border-line bg-surface'
      }`}
    >
      {selected ? (
        <IconSquareCheckFilled color={colors.primary} size={28} />
      ) : (
        <IconSquare color={colors.ink2} size={28} strokeWidth={1.5} />
      )}
      <View className="flex-1">
        <AppText variant="bodyStrong">{candidate.name}</AppText>
      </View>
    </PressableScale>
  );
}
