import { Chip, type ChipTone } from '@/components/ui';
import type { ReplacementStatus } from '@/lib/mock/replacements';
import { strings } from '@/lib/strings';

const look: Record<ReplacementStatus, { tone: ChipTone; glyph: string }> = {
  open: { tone: 'warn', glyph: '◌' },
  held: { tone: 'next', glyph: '●' },
  confirmed: { tone: 'success', glyph: '✓' },
};

/** Replacement request status: glyph + word, never color alone. */
export function ReplacementStatusChip({ status }: { status: ReplacementStatus }) {
  return <Chip label={strings.replacement.status[status]} tone={look[status].tone} glyph={look[status].glyph} />;
}
