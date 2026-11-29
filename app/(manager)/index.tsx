import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttendanceRow } from '@/components/dashboard/AttendanceRow';
import { GroupProgressRow } from '@/components/dashboard/GroupProgressRow';
import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { StatTile } from '@/components/dashboard/StatTile';
import { IncidentRow } from '@/components/incidents/IncidentRow';
import { RebalanceCard } from '@/components/rebalance/RebalanceCard';
import { TeamPerformanceRow } from '@/components/rebalance/TeamPerformanceRow';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { ReplacementRow } from '@/components/replacements/ReplacementRow';
import { AppText, Button, ErrorState, LoadingState, PriorityBanner, ScreenBackground } from '@/components/ui';
import { formatDayLong, formatTimeAgo } from '@/lib/format';
import { useAttendance, useGroupProgress } from '@/lib/queries/dashboard';
import { effectiveSeverity, needsAcknowledgement, useIncidentQueue } from '@/lib/queries/incidents';
import { useRebalancePlan, useTeamPerformance } from '@/lib/queries/reallocation';
import { useReplacementRequests } from '@/lib/queries/replacements';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.dashboard;
/** Rows shown per list before "Show all". */
const PREVIEW = 3;

/**
 * Manager Dashboard (PRD 4.1, M5–M7): the one unacknowledged urgent incident
 * on top, then today's attendance, open incidents, shift cover and task
 * progress by group. Each section links to its full screen.
 */
export default function ManagerDashboard() {
  const attendance = useAttendance();
  const progress = useGroupProgress();
  const incidents = useIncidentQueue();
  const cover = useReplacementRequests();
  const rebalancePlan = useRebalancePlan();
  const teams = useTeamPerformance();
  const [showAllAttention, setShowAllAttention] = useState(false);

  const queries = [attendance, progress, incidents, cover, rebalancePlan, teams];
  const refetchAll = () => queries.forEach((q) => void q.refetch());
  const refreshing = queries.some((q) => q.isRefetching);

  if (queries.some((q) => q.isPending)) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (queries.some((q) => q.isError)) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={refetchAll} retrying={refreshing} />
      </ScreenBackground>
    );
  }

  const rows = attendance.data ?? [];
  const count = (status: string) => rows.filter((r) => r.status === status).length;
  const onSite = count('on_site');
  const expected = rows.filter((r) => r.status !== 'later').length;
  const attention = rows.filter((r) => r.status === 'no_show' || r.status === 'late');
  const shownAttention = showAllAttention ? attention : attention.slice(0, PREVIEW);
  const upcoming = s.attendance.upcoming(count('due'), count('later'));

  const openIncidents = (incidents.data ?? []).filter((i) => i.status !== 'resolved');
  const urgent = openIncidents.find(needsAcknowledgement);
  const openCover = (cover.data ?? []).filter((r) => r.status !== 'confirmed');

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetchAll} tintColor={colors.primary} />}
        >
          <ScreenHeader title={s.title} subtitle={s.subtitle(s.venue, formatDayLong(new Date().toISOString()))} />

          {urgent ? (
            <PriorityBanner
              emoji="🚨"
              title={s.urgent.title(
                strings.incidents.types[urgent.type].label,
                strings.ui.severity[effectiveSeverity(urgent)],
              )}
              subtitle={s.urgent.subtitle(urgent.whereText, formatTimeAgo(urgent.createdAt))}
              primaryAction={{
                label: s.urgent.open,
                onPress: () => router.push({ pathname: '/incident/[id]', params: { id: urgent.id } }),
              }}
            />
          ) : null}

          {/* Pitch demo: 60 of 100 checked in → adaptive rebalance. */}
          {rebalancePlan.data ? <RebalanceCard plan={rebalancePlan.data} /> : null}

          {/* Attendance (M5) */}
          <View className="gap-3">
            <SectionHeader title={s.attendance.title} />
            <View className="flex-row gap-2">
              <StatTile
                label={s.attendance.onSite}
                value={onSite}
                detail={s.attendance.ofTotal(onSite, expected)}
                glyph="✓"
                tone="success"
              />
              <StatTile label={s.attendance.late} value={count('late')} glyph="◷" tone="warn" />
              <StatTile label={s.attendance.noShow} value={count('no_show')} glyph="✕" tone="neutral" />
            </View>
            {upcoming ? (
              <AppText variant="label" tone="ink2">
                {upcoming}
              </AppText>
            ) : null}
            {attention.length === 0 ? (
              <AppText tone="ink2">{s.attendance.allGood}</AppText>
            ) : (
              <View className="gap-2">
                <AppText variant="headline">{s.attendance.needsAttention}</AppText>
                {shownAttention.map((row) => (
                  <AttendanceRow key={row.id} row={row} />
                ))}
                {attention.length > PREVIEW ? (
                  <View className="items-start">
                    <Button
                      label={showAllAttention ? s.showLess : s.showAll(attention.length)}
                      variant="ghost"
                      size="md"
                      onPress={() => setShowAllAttention((v) => !v)}
                    />
                  </View>
                ) : null}
              </View>
            )}
          </View>

          {/* Pitch demo: teams only, never individual rankings. */}
          <View className="gap-3">
            <SectionHeader title={strings.rebalance.performance.title} />
            {(teams.data ?? []).map((team) => (
              <TeamPerformanceRow key={team.teamId} team={team} />
            ))}
          </View>

          {/* Incidents (M8) */}
          <View className="gap-3">
            <SectionHeader
              title={s.incidents.title}
              count={openIncidents.length}
              onSeeAll={() => router.push('/incidents')}
            />
            {openIncidents.length === 0 ? (
              <AppText tone="ink2">{s.incidents.none}</AppText>
            ) : (
              openIncidents.slice(0, 2).map((incident) => <IncidentRow key={incident.id} incident={incident} />)
            )}
          </View>

          {/* Shift cover (M6): one tap from a dropped shift to asking volunteers. */}
          <View className="gap-3">
            <SectionHeader title={s.cover.title} count={openCover.length} onSeeAll={() => router.push('/replacements')} />
            {openCover.length === 0 ? (
              <AppText tone="ink2">{s.cover.none}</AppText>
            ) : (
              openCover.slice(0, PREVIEW).map((request) => <ReplacementRow key={request.id} request={request} />)
            )}
          </View>

          {/* Task progress (M7): behind schedule first. */}
          <View className="gap-3">
            <SectionHeader title={s.progress.title} />
            {(progress.data ?? []).length === 0 ? (
              <AppText tone="ink2">{s.progress.none}</AppText>
            ) : (
              (progress.data ?? []).map((group) => <GroupProgressRow key={group.groupId} group={group} />)
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
