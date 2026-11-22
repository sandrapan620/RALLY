import { IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { formatDayShort, formatTimeRange } from '@/lib/format';
import type { ReplacementRequest } from '@/lib/mock/replacements';
import { strings } from '@/lib/strings';
import { colors, shadow } from '@/lib/theme';
import { ReplacementStatusChip } from './ReplacementStatusChip';

const s = strings.replacement;

/** Where a request stands, in one line: who accepted, who covers, or how many were asked. */
export function offerLine(request: ReplacementRequest): string {
  const accepted = request.offers.find((o) => o.status === 'accepted');
  if (request.status === 'confirmed' && accepted) return s.coveredBy(accepted.volunteerName);
  if (request.status === 'held' && accepted) return s.acceptedBy(accepted.volunteerName);
  const declined = request.offers.filter((o) => o.status === 'declined').length;
  return s.offerSummary(request.offers.length, declined);
}

/** One dropped shift in the lead/manager list. */
export function ReplacementRow({ request }: { request: ReplacementRequest }) {
  const when = `${formatDayShort(request.shift.startsAt)}, ${formatTimeRange(request.shift.startsAt, request.shift.endsAt)}`;
  const detail = offerLine(request);

  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/replacements/[id]', params: { id: request.id } })}
      accessibilityRole="button"
      accessibilityLabel={s.rowA11y(request.shift.roleName, when, s.status[request.status], detail)}
      className="gap-3 rounded-tile border border-line bg-surface p-4"
      style={{ boxShadow: shadow.card }}
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-0.5">
          <AppText variant="headline">{request.shift.roleName}</AppText>
          <AppText tone="ink2" numeric>
            {when}
          </AppText>
          <AppText variant="label" tone="ink2">
            {request.shift.groupName}
          </AppText>
        </View>
        <IconChevronRight color={colors.ink2} size={22} />
      </View>
      <AppText>{s.dropped(request.droppedByName, strings.drop.reasons[request.reason])}</AppText>
      <View className="flex-row flex-wrap items-center gap-2">
        <ReplacementStatusChip status={request.status} />
        <AppText variant="label" tone="ink2">
          {detail}
        </AppText>
      </View>
    </PressableScale>
  );
}
