import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { PersonCheckRow } from '@/components/manage/PersonCheckRow';
import { AppText, Button, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useLeadTeamPool, useSplitTeamPoints } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance.pool;

/**
 * Lead: split the team points the manager awarded. RALLY suggests the people
 * who moved to help and those who finished their tasks; the lead can untick anyone.
 */
export default function SplitTeamPoints() {
  const pool = useLeadTeamPool();
  const split = useSplitTeamPoints();
  const [unticked, setUnticked] = useState<string[]>([]);

  if (pool.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (pool.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => void pool.refetch()} retrying={pool.isRefetching} />
      </ScreenBackground>
    );
  }
  if (pool.data.pool <= 0) {
    return (
      <ScreenBackground>
        <EmptyState title={s.empty} />
      </ScreenBackground>
    );
  }

  const picked = pool.data.suggestions.filter((p) => !unticked.includes(p.personId)).map((p) => p.personId);
  const each = picked.length > 0 ? Math.floor(pool.data.pool / picked.length) : 0;
  const toggle = (id: string) => setUnticked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <StepScreen
      nav="close"
      title={s.title}
      body={s.body(pool.data.pool)}
      actions={
        <>
          {split.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(split.error)}
            </AppText>
          ) : null}
          <Button
            label={s.confirm(picked.length)}
            onPress={() => split.mutate({ personIds: picked, reason: s.reason }, { onSuccess: () => router.back() })}
            loading={split.isPending}
            disabled={picked.length === 0}
            fullWidth
          />
        </>
      }
    >
      <AppText variant="headline" numeric accessibilityLiveRegion="polite">
        {s.each(each)}
      </AppText>
      <View className="gap-2">
        {pool.data.suggestions.map((p) => (
          <PersonCheckRow
            key={p.personId}
            name={`${p.name} · ${s.why[p.why]}`}
            selected={picked.includes(p.personId)}
            onToggle={() => toggle(p.personId)}
          />
        ))}
      </View>
    </StepScreen>
  );
}
