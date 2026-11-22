import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChoiceChips } from '@/components/manage/ChoiceChips';
import { FieldLabel } from '@/components/manage/FieldLabel';
import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, EmptyState, ErrorState, LoadingState, ScreenBackground, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useAddPoints, usePointsRows } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';

const s = strings.pointsAdmin;
const AMOUNTS = ['5', '10', '25', '50'] as const;
type Amount = (typeof AMOUNTS)[number];

/**
 * Manager: add points to one volunteer (M10). A reason is required and is kept
 * in the points log; the volunteer sees it in their history as "From your manager".
 */
export default function AddPoints() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rows = usePointsRows();
  const add = useAddPoints();
  const [amount, setAmount] = useState<Amount>('10');
  const [reason, setReason] = useState('');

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
  const row = rows.data.find((r) => r.personId === id);
  if (!row) {
    return (
      <ScreenBackground>
        <EmptyState title={strings.manage.notFound} />
      </ScreenBackground>
    );
  }

  return (
    <StepScreen
      nav="close"
      title={row.name}
      body={s.balance(row.balance)}
      actions={
        <>
          {add.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(add.error)}
            </AppText>
          ) : null}
          <Button
            label={s.add}
            onPress={() =>
              add.mutate({ personId: row.personId, amount: Number(amount), reason }, { onSuccess: () => router.back() })
            }
            loading={add.isPending}
            disabled={!reason.trim()}
            fullWidth
          />
        </>
      }
    >
      <FieldLabel label={s.amount}>
        <ChoiceChips<Amount>
          options={AMOUNTS.map((a) => ({ value: a, label: strings.preview.points.amount(Number(a)) }))}
          value={amount}
          onChange={setAmount}
        />
      </FieldLabel>
      <TextField label={s.reason} placeholder={s.reasonPlaceholder} value={reason} onChangeText={setReason} />
    </StepScreen>
  );
}
