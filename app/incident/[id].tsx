import { useLocalSearchParams } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IncidentFacts } from '@/components/incidents/IncidentFacts';
import { IncidentStatusChip } from '@/components/incidents/IncidentStatusChip';
import { IncidentUpdates } from '@/components/incidents/IncidentUpdates';
import { StatusTimeline } from '@/components/incidents/StatusTimeline';
import { TriageInstructionCard } from '@/components/incidents/TriageInstructionCard';
import { TriageSeverityCard } from '@/components/incidents/TriageSeverityCard';
import {
  AppText,
  BottomActionBar,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
  SeverityChip,
} from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import { errorMessage } from '@/lib/errors';
import { STATUS_ORDER, type Incident } from '@/lib/mock/incidents';
import {
  effectiveSeverity,
  needsAcknowledgement,
  useAcknowledgeIncident,
  useIncident,
  useSetIncidentStatus,
} from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.incidents.detail;
const t = strings.incidents.triage;

/**
 * One incident. The reporter sees the status timeline and manager updates (V9).
 * A manager sees the same report plus triage (M9): acknowledge, confirm severity,
 * send an instruction, move the status forward.
 */
export default function IncidentDetail() {
  const { id, sent } = useLocalSearchParams<{ id: string; sent?: string }>();
  const isManager = usePreviewRole() === 'manager';
  const incident = useIncident(id);

  if (incident.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (incident.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => incident.refetch()} retrying={incident.isRefetching} />
      </ScreenBackground>
    );
  }
  if (!incident.data) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFoundTitle} body={s.notFoundBody} />
      </ScreenBackground>
    );
  }

  const data = incident.data;
  const resolved = data.status === 'resolved';

  const timeline = (
    <Card className="gap-4">
      <AppText variant="headline">{s.statusTitle}</AppText>
      <StatusTimeline incident={data} />
    </Card>
  );
  const updates = (
    <View className="gap-3">
      <AppText variant="headline" accessibilityRole="header">
        {s.updatesTitle}
      </AppText>
      <IncidentUpdates incident={data} />
    </View>
  );
  const facts = <IncidentFacts incident={data} showCoordinates={isManager} />;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 p-6"
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={incident.isRefetching}
              onRefresh={() => void incident.refetch()}
              tintColor={colors.primary}
            />
          }
        >
          {sent && !isManager ? (
            <Card tone="highlight" accessibilityRole="alert">
              <AppText variant="headline">✓ {s.sentTitle}</AppText>
              <AppText>{s.sentBody}</AppText>
            </Card>
          ) : null}

          <IncidentHeader incident={data} />

          {isManager && needsAcknowledgement(data) ? (
            <View className="gap-1 rounded-card border-[2px] border-danger bg-dangerSoft p-4" accessibilityRole="alert">
              <AppText variant="headline" tone="danger">
                ▲ {t.needsAckTitle}
              </AppText>
            </View>
          ) : null}

          {isManager ? (
            <>
              {facts}
              {resolved ? null : <TriageSeverityCard incident={data} />}
              {resolved ? null : <TriageInstructionCard incident={data} />}
              {timeline}
              {updates}
            </>
          ) : (
            <>
              {timeline}
              {updates}
              {facts}
            </>
          )}
        </ScrollView>
        {isManager ? <ManagerActionBar incident={data} /> : null}
      </SafeAreaView>
    </ScreenBackground>
  );
}

function IncidentHeader({ incident }: { incident: Incident }) {
  const type = strings.incidents.types[incident.type];
  return (
    <View className="gap-3">
      <AppText variant="label" tone="ink2" numeric>
        {s.ref(incident.ref)}
      </AppText>
      <View className="flex-row items-center gap-3">
        <AppText variant="display" importantForAccessibility="no">
          {type.emoji}
        </AppText>
        <AppText variant="title1" accessibilityRole="header" className="flex-1">
          {type.label}
        </AppText>
      </View>
      <View className="flex-row flex-wrap items-center gap-2">
        <SeverityChip severity={effectiveSeverity(incident)} provisional={!incident.confirmedSeverity} />
        <IncidentStatusChip status={incident.status} />
      </View>
      <AppText variant="label" tone="ink2">
        {incident.confirmedSeverity ? s.confirmed : s.provisional}
      </AppText>
    </View>
  );
}

/** The one primary action at the bottom: acknowledge first if needed, otherwise the next status. */
function ManagerActionBar({ incident }: { incident: Incident }) {
  const acknowledge = useAcknowledgeIncident();
  const setStatus = useSetIncidentStatus();
  const next = STATUS_ORDER[STATUS_ORDER.indexOf(incident.status) + 1];
  const error = acknowledge.error ?? setStatus.error;

  if (!next) {
    return (
      <BottomActionBar>
        <AppText tone="ink2" className="text-center">
          ✓ {t.resolvedNote}
        </AppText>
      </BottomActionBar>
    );
  }

  return (
    <BottomActionBar>
      {error ? (
        <AppText variant="label" tone="danger" accessibilityLiveRegion="polite">
          {errorMessage(error)}
        </AppText>
      ) : null}
      {needsAcknowledgement(incident) ? (
        <Button
          label={t.acknowledge}
          variant="danger"
          onPress={() => acknowledge.mutate(incident.id)}
          loading={acknowledge.isPending}
          accessibilityHint={t.acknowledgeHint}
          fullWidth
        />
      ) : (
        <Button
          label={t.next[next as keyof typeof t.next]}
          onPress={() => setStatus.mutate({ id: incident.id, status: next })}
          loading={setStatus.isPending}
          fullWidth
        />
      )}
    </BottomActionBar>
  );
}
