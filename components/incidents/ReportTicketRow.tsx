import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { formatMessageTime } from '@/lib/format';
import type { Incident } from '@/lib/mock/incidents';
import { hasNewUpdate, latestUpdate } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { describeUpdate } from './describeUpdate';
import { IncidentStatusChip } from './IncidentStatusChip';

const s = strings.incidents.tickets;

type ReportTicketRowProps = {
  incident: Incident;
  onPress: () => void;
};

/**
 * One report as a ticket in Chat → Your reports: number and type, where, the
 * latest manager update as a preview, its time, status, and a "New update"
 * badge (word + dot, not color alone) until the reporter opens it.
 */
export function ReportTicketRow({ incident, onPress }: ReportTicketRowProps) {
  const type = strings.incidents.types[incident.type];
  const latest = latestUpdate(incident);
  const isNew = hasNewUpdate(incident);
  const preview =
    latest.kind === 'instruction' && latest.note
      ? s.instructionPreview(latest.actorName, latest.note)
      : latest.kind === 'status' && latest.status === 'submitted'
        ? s.submittedPreview
        : describeUpdate(latest);

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={s.rowA11y(incident.ref, type.label, strings.incidents.status[incident.status], isNew)}
      className="min-h-[76px] flex-row items-start gap-3 rounded-tile bg-surface p-3"
    >
      <View className="h-12 w-12 items-center justify-center rounded-input bg-surface2">
        <AppText variant="title2" importantForAccessibility="no">
          {type.emoji}
        </AppText>
      </View>
      <View className="flex-1 gap-1.5">
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
            {strings.incidents.detail.ref(incident.ref)} · {type.label}
          </AppText>
          <AppText variant="caption" tone="ink2">
            {formatMessageTime(latest.at)}
          </AppText>
        </View>
        {incident.whereText ? (
          <AppText variant="label" tone="ink2" numberOfLines={1}>
            {incident.whereText}
          </AppText>
        ) : null}
        <AppText variant="label" tone={isNew ? 'ink' : 'ink2'} numberOfLines={2} className={isNew ? 'font-body-semibold' : ''}>
          {preview}
        </AppText>
        <View className="flex-row flex-wrap items-center gap-2">
          <IncidentStatusChip status={incident.status} />
          {isNew ? (
            <View className="flex-row items-center gap-1.5 rounded-pill bg-accentSoft px-2.5 py-1">
              <View className="h-2 w-2 rounded-pill bg-primary" />
              <AppText variant="caption" className="font-body-semibold">
                {s.newUpdate}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
    </PressableScale>
  );
}
