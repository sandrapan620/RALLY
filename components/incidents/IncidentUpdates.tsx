import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import { formatTimeAgo } from '@/lib/format';
import type { Incident } from '@/lib/mock/incidents';
import { strings } from '@/lib/strings';
import { describeUpdate as describe } from './describeUpdate';

const s = strings.incidents.detail;

/**
 * Manager activity on a report, newest first. Instructions show their full
 * text in a highlighted card so the reporter can't miss them. The initial
 * "submitted" entry is left out: the timeline above already shows it.
 */
export function IncidentUpdates({ incident }: { incident: Incident }) {
  const updates = incident.updates
    .filter((u) => !(u.kind === 'status' && u.status === 'submitted'))
    .sort((a, b) => b.at.localeCompare(a.at));

  if (updates.length === 0) {
    return <AppText tone="ink2">{s.noUpdates}</AppText>;
  }

  return (
    <View className="gap-3">
      {updates.map((update) =>
        update.kind === 'instruction' ? (
          <Card key={update.id} tone="highlight">
            <AppText variant="label" tone="ink2">
              {describe(update)} · {formatTimeAgo(update.at)}
            </AppText>
            <AppText variant="bodyStrong">{update.note}</AppText>
          </Card>
        ) : (
          <View key={update.id} className="flex-row items-start gap-2 px-1">
            <AppText tone="ink2" importantForAccessibility="no">
              •
            </AppText>
            <AppText className="flex-1">
              {describe(update)}
              <AppText tone="ink2"> · {formatTimeAgo(update.at)}</AppText>
            </AppText>
          </View>
        ),
      )}
    </View>
  );
}
