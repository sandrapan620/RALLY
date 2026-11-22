import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IncidentRow } from '@/components/incidents/IncidentRow';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui';
import { useIncidentQueue } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.incidents.queue;

type Filter = 'open' | 'resolved';
const filters: SegmentedOption<Filter>[] = [
  { value: 'open', label: s.filters.open },
  { value: 'resolved', label: s.filters.resolved },
];

/**
 * Manager incident queue (M8): unacknowledged high/critical first, then by
 * severity, then newest. Pull to refresh until Realtime is wired.
 */
export default function ManagerIncidents() {
  const queue = useIncidentQueue();
  const [filter, setFilter] = useState<Filter>('open');

  if (queue.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (queue.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => queue.refetch()} retrying={queue.isRefetching} />
      </ScreenBackground>
    );
  }

  const open = queue.data.filter((i) => i.status !== 'resolved');
  const shown = filter === 'open' ? open : queue.data.filter((i) => i.status === 'resolved');
  const empty = filter === 'open' ? s.emptyOpen : s.emptyResolved;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={
            <RefreshControl refreshing={queue.isRefetching} onRefresh={() => void queue.refetch()} tintColor={colors.primary} />
          }
        >
          <ScreenHeader title={s.title} subtitle={s.subtitle(open.length)} />
          <SegmentedControl options={filters} value={filter} onChange={setFilter} />
          {shown.length === 0 ? (
            <EmptyState title={empty.title} body={empty.body} />
          ) : (
            <View className="gap-3">
              {shown.map((incident) => (
                <IncidentRow key={incident.id} incident={incident} />
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
