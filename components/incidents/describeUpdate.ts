import type { IncidentUpdate } from '@/lib/mock/incidents';
import { strings } from '@/lib/strings';

const s = strings.incidents.detail;

/** One line for an update: "Sam Rivera moved it to In progress". Shared by the timeline and Your reports. */
export function describeUpdate(update: IncidentUpdate): string {
  switch (update.kind) {
    case 'acknowledged':
      return s.update.acknowledged(update.actorName);
    case 'severity':
      return s.update.severity(update.actorName, update.severity ? strings.ui.severity[update.severity] : '');
    case 'status':
      return s.update.status(update.actorName, update.status ? strings.incidents.status[update.status] : '');
    case 'instruction':
      return s.update.instruction(update.actorName);
  }
}
