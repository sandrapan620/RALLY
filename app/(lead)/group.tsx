import { router } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttendanceRow } from '@/components/dashboard/AttendanceRow';
import { GroupProgressRow } from '@/components/dashboard/GroupProgressRow';
import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { ShiftManageList } from '@/components/manage/ShiftManageList';
import { ReplacementRow } from '@/components/replacements/ReplacementRow';
import { AppText, Button, Card, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { LEAD_TEAM_ID } from '@/lib/mock/reallocation';
import { useAttendance, useGroupProgress } from '@/lib/queries/dashboard';
import { useProfile } from '@/lib/queries/manage';
import { useLeadTeamPool, useRebalancePlan } from '@/lib/queries/reallocation';
import { useReplacementRequests } from '@/lib/queries/replacements';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const d = strings.dashboard;

/** Lead Group tab (PRD 4.1): the group's attendance, task progress, shift cover and shifts. */
export default function LeadGroup() {
  const profile = useProfile();
  const attendance = useAttendance();
  const progress = useGroupProgress();
  const cover = useReplacementRequests();
  const rebalancePlan = useRebalancePlan();
  const pool = useLeadTeamPool();
  const queries = [profile, attendance, progress, cover, rebalancePlan, pool];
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

  const groupName = profile.data?.groupName ?? '';
  const rows = (attendance.data ?? []).filter((r) => r.groupName === groupName && r.status !== 'later');
  const groupProgress = (progress.data ?? []).find((g) => g.groupName === groupName);
  const openCover = (cover.data ?? []).filter((r) => r.status !== 'confirmed');
  const plan = rebalancePlan.data;
  const incoming = plan && plan.status !== 'draft' ? plan.moves.filter((m) => m.toTeamId === LEAD_TEAM_ID).length : 0;
  const poolPoints = pool.data?.pool ?? 0;
  const r = strings.rebalance;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView
          contentContainerClassName={TAB_SCREEN_CONTENT}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetchAll} tintColor={colors.primary} />}
        >
          <ScreenHeader title={groupName} />

          {/* Pitch demo: new teammates from the rebalance, then team points to split. */}
          {incoming > 0 ? (
            <Card tone="highlight">
              <AppText variant="headline">
                {plan?.status === 'approved' ? r.incoming.approved(incoming) : r.incoming.title(incoming)}
              </AppText>
              <Button
                label={r.incoming.review}
                size="md"
                variant={plan?.status === 'approved' ? 'secondary' : 'primary'}
                onPress={() => router.push('/rebalance/approve')}
              />
            </Card>
          ) : null}
          {poolPoints > 0 ? (
            <Card tone="highlight">
              <AppText variant="headline">★ {r.pool.card(poolPoints)}</AppText>
              <Button label={r.pool.split} size="md" variant="accent" onPress={() => router.push('/rebalance/split')} />
            </Card>
          ) : null}

          <View className="gap-2">
            <SectionHeader title={d.attendance.title} />
            {rows.length === 0 ? (
              <AppText tone="ink2">{d.attendance.allGood}</AppText>
            ) : (
              rows.map((row) => <AttendanceRow key={row.id} row={row} />)
            )}
          </View>

          {groupProgress ? (
            <View className="gap-2">
              <SectionHeader title={d.progress.title} />
              <GroupProgressRow group={groupProgress} />
            </View>
          ) : null}

          <View className="gap-2">
            <SectionHeader title={d.cover.title} count={openCover.length} onSeeAll={() => router.push('/replacements')} />
            {openCover.length === 0 ? (
              <AppText tone="ink2">{d.cover.none}</AppText>
            ) : (
              openCover.map((request) => <ReplacementRow key={request.id} request={request} />)
            )}
          </View>

          <View className="gap-2">
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <SectionHeader title={strings.manage.shifts} />
              </View>
              <Button
                label={strings.manage.new}
                size="md"
                variant="secondary"
                onPress={() => router.push({ pathname: '/manage/shift/[id]', params: { id: 'new' } })}
                accessibilityLabel={strings.manage.newShiftA11y}
              />
            </View>
            <ShiftManageList />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
