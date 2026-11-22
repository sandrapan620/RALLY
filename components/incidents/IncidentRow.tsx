import { IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, PressableScale, SeverityChip } from '@/components/ui';
import { formatTimeAgo } from '@/lib/format';
import type { Incident } from '@/lib/mock/incidents';
import { effectiveSeverity, needsAcknowledgement } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { colors, shadow } from '@/lib/theme';
import { IncidentStatusChip } from './IncidentStatusChip';

const s = strings.incidents.queue;

/**
 * One report in the manager queue. Unacknowledged high/critical reports get a
 * red outline and a "Not acknowledged" line (red is allowed: incidents only).
 */
export function IncidentRow({ incident }: { incident: Incident }) {
  const type = strings.incidents.types[incident.type];
  const severity = effectiveSeverity(incident);
  const unacked = needsAcknowledgement(incident);

  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/incident/[id]', params: { id: incident.id } })}
      accessibilityRole="button"
      accessibilityLabel={s.rowA11y(
        type.label,
        strings.ui.severity[severity],
        strings.incidents.status[incident.status],
        incident.whereText,
        unacked,
      )}
      className={`gap-3 rounded-tile bg-surface p-4 ${unacked ? 'border-[2px] border-danger' : 'border border-line'}`}
      style={{ boxShadow: shadow.card }}
    >
      <View className="flex-row flex-wrap items-center gap-2">
        <SeverityChip severity={severity} provisional={!incident.confirmedSeverity} />
        <IncidentStatusChip status={incident.status} />
      </View>

      <View className="flex-row items-center gap-3">
        <AppText variant="title2" importantForAccessibility="no">
          {type.emoji}
        </AppText>
        <View className="flex-1 gap-0.5">
          <AppText variant="headline">{type.label}</AppText>
          {incident.whereText ? <AppText tone="ink2">{incident.whereText}</AppText> : null}
        </View>
        <IconChevronRight color={colors.ink2} size={22} />
      </View>

      {incident.description ? (
        <AppText numberOfLines={2}>{incident.description}</AppText>
      ) : null}

      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <AppText variant="label" tone="ink2" numeric>
          {strings.incidents.detail.ref(incident.ref)} · {incident.reporterName} · {formatTimeAgo(incident.createdAt)}
        </AppText>
        {unacked ? (
          <AppText variant="label" tone="danger" className="font-body-semibold">
            ▲ {s.needsAck}
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}
