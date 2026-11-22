import { router } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PointsStar } from '@/components/PointsStar';
import { AppText, EmptyState, ErrorState, LoadingState, PressableScale, ScreenBackground } from '@/components/ui';
import { usePointsRows } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.pointsAdmin;

/** Manager: every volunteer's balance (M10). Tap one to add points. */
export default function PointsAdmin() {
  const rows = usePointsRows();

  if (rows.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (rows.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => void rows.refetch()} retrying={rows.isRefetching} />
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right', 'bottom']}>
        <ScrollView
          contentContainerClassName="flex-grow gap-2 p-5"
          refreshControl={<RefreshControl refreshing={rows.isRefetching} onRefresh={() => void rows.refetch()} tintColor={colors.primary} />}
        >
          {rows.data.length === 0 ? <EmptyState /> : null}
          {rows.data.map((row) => (
            <PressableScale
              key={row.personId}
              onPress={() => router.push({ pathname: '/manage/points/[id]', params: { id: row.personId } })}
              accessibilityRole="button"
              accessibilityLabel={s.rowA11y(row.name, row.groupName, row.balance)}
              className="min-h-[64px] flex-row items-center gap-3 rounded-tile bg-surface px-4 py-2"
            >
              <View className="flex-1 gap-0.5">
                <AppText variant="bodyStrong">{row.name}</AppText>
                <AppText variant="label" tone="ink2" numberOfLines={1}>
                  {row.groupName}
                </AppText>
              </View>
              <PointsStar points={row.balance} />
            </PressableScale>
          ))}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
