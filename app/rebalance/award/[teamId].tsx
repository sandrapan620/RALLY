import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { StepScreen } from '@/components/layout/StepScreen';
import { ChoiceChips } from '@/components/manage/ChoiceChips';
import { FieldLabel } from '@/components/manage/FieldLabel';
import { AppText, Button, EmptyState, ErrorState, LoadingState, ScreenBackground, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useAwardTeamPoints, useTeamPerformance } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';

const s = strings.rebalance.award;

/** Manager: award points to a whole team. The lead then splits them. Points only ever add. */
export default function AwardTeamPoints() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const performance = useTeamPerformance();
  const award = useAwardTeamPoints();
  const [amount, setAmount] = useState<string | null>(null);
  const [reason, setReason] = useState<string>(s.reasonDefault);

  if (performance.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (performance.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => void performance.refetch()} retrying={performance.isRefetching} />
      </ScreenBackground>
    );
  }
  const team = performance.data.find((t) => t.teamId === teamId);
  if (!team) {
    return (
      <ScreenBackground>
        <EmptyState title={strings.manage.notFound} />
      </ScreenBackground>
    );
  }

  const suggested = team.suggestedAward ?? 60;
  const options = [suggested / 2, suggested, suggested * 2].map(String);
  const chosen = amount ?? String(suggested);

  return (
    <StepScreen
      nav="close"
      title={s.title(team.name)}
      body={strings.rebalance.performance.suggested(suggested)}
      actions={
        <>
          {award.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(award.error)}
            </AppText>
          ) : null}
          <Button
            label={s.button}
            onPress={() =>
              award.mutate({ teamId: team.teamId, amount: Number(chosen), reason }, { onSuccess: () => router.back() })
            }
            loading={award.isPending}
            disabled={!reason.trim()}
            fullWidth
          />
        </>
      }
    >
      <FieldLabel label={s.amount}>
        <ChoiceChips<string>
          options={options.map((a) => ({ value: a, label: strings.preview.points.amount(Number(a)) }))}
          value={chosen}
          onChange={setAmount}
        />
      </FieldLabel>
      <TextField label={s.reason} value={reason} onChangeText={setReason} />
    </StepScreen>
  );
}
