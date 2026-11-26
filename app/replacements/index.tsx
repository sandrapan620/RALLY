import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReplacementRow } from '@/components/replacements/ReplacementRow';
import { AppText, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import type { ReplacementStatus } from '@/lib/mock/replacements';
import { useReplacementRequests } from '@/lib/queries/replacements';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.replacement;
const SECTIONS: ReplacementStatus[] = ['held', 'open', 'confirmed'];

/**
 * Replacement requests for a lead (their group) or a manager (the venue), M5–M6.
 * Ready to confirm first, then shifts still finding cover, then covered ones.
 */
export default function ReplacementRequests() {
  const requests = useReplacementRequests();

  if (requests.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (requests.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => requests.refetch()} retrying={requests.isRefetching} />
      </ScreenBackground>
    );
  }

  const open = requests.data.filter((r) => r.status !== 'confirmed').length;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right', 'bottom']}>
        <ScrollView
          contentContainerClassName="flex-grow gap-6 px-5 pb-8 pt-4"
          refreshControl={
            <RefreshControl refreshing={requests.isRefetching} onRefresh={() => void requests.refetch()} tintColor={colors.primary} />
          }
        >
          {requests.data.length === 0 ? (
            <EmptyState title={s.emptyTitle} body={s.emptyBody} />
          ) : (
            <>
              <AppText tone="ink2">{s.openCount(open)}</AppText>
              {SECTIONS.map((status) => {
                const items = requests.data.filter((r) => r.status === status);
                if (items.length === 0) return null;
                return (
                  <View key={status} className="gap-3">
                    <AppText variant="headline" accessibilityRole="header">
                      {s.sections[status]}
                    </AppText>
                    {items.map((request) => (
                      <ReplacementRow key={request.id} request={request} />
                    ))}
                  </View>
                );
              })}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
