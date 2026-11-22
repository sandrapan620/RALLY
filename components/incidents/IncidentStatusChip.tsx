import { Chip, type ChipTone } from '@/components/ui';
import type { IncidentStatus } from '@/lib/mock/incidents';
import { strings } from '@/lib/strings';

const look: Record<IncidentStatus, { tone: ChipTone; glyph: string }> = {
  submitted: { tone: 'neutral', glyph: '○' },
  under_review: { tone: 'next', glyph: '◔' },
  in_progress: { tone: 'warn', glyph: '◑' },
  resolved: { tone: 'success', glyph: '✓' },
};

/** Incident status as a chip: glyph + word, never color alone. */
export function IncidentStatusChip({ status }: { status: IncidentStatus }) {
  return <Chip label={strings.incidents.status[status]} tone={look[status].tone} glyph={look[status].glyph} />;
}
