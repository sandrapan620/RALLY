import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button, LoadingState } from '@/components/ui';
import { useMyIncidents } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { ReportTicketRow } from './ReportTicketRow';

const s = strings.incidents.tickets;

/**
 * Chat → Your reports: the volunteer's incident reports as tickets, open ones
 * first. Has its own loading, empty and error states so a failure here never
 * hides the conversations above it.
 */
export function YourReportsSection() {
  const reports = useMyIncidents();

  return (
    <View className="gap-3">
      <AppText variant="title2" accessibilityRole="header">
        {s.title}
      </AppText>
      {reports.isPending ? (
        <LoadingState />
      ) : reports.isError ? (
        <View className="gap-2 rounded-tile bg-surface p-4">
          <AppText tone="ink2">{s.loadFailed}</AppText>
          <Button
            label={strings.ui.retry}
            variant="secondary"
            size="md"
            onPress={() => void reports.refetch()}
            loading={reports.isRefetching}
          />
        </View>
      ) : reports.data.length === 0 ? (
        <View className="gap-1 rounded-tile bg-surface p-4">
          <AppText variant="bodyStrong">{s.emptyTitle}</AppText>
          <AppText tone="ink2">{s.emptyBody}</AppText>
        </View>
      ) : (
        reports.data.map((incident) => (
          <ReportTicketRow
            key={incident.id}
            incident={incident}
            onPress={() => router.push({ pathname: '/incident/[id]', params: { id: incident.id } })}
          />
        ))
      )}
    </View>
  );
}
