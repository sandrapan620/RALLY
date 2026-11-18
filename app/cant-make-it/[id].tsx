import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, ChoiceRow } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import type { DropReason } from '@/lib/mock/api';
import { useDropShift } from '@/lib/queries/shifts';
import { strings } from '@/lib/strings';

const reasons: DropReason[] = ['sick', 'travel', 'family', 'other'];

/**
 * "Can't make it": pick a reason, send. Only shows "Sent" after the server confirms.
 * Picking and confirming the replacement is the shift-replacement task.
 */
export default function CantMakeIt() {
  const s = strings.drop;
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reason, setReason] = useState<DropReason | null>(null);
  const drop = useDropShift();

  if (drop.isSuccess) {
    return (
      <StepScreen
        nav="none"
        emoji="👍"
        title={s.sentTitle}
        body={s.sentBody}
        actions={<Button label={s.done} onPress={() => router.back()} fullWidth />}
      />
    );
  }

  return (
    <StepScreen
      nav="close"
      title={s.title}
      body={s.body}
      actions={
        <Button
          label={s.send}
          onPress={() => reason && drop.mutate({ shiftId: id, reason })}
          disabled={!reason}
          loading={drop.isPending}
          fullWidth
        />
      }
    >
      <View className="gap-3" accessibilityRole="radiogroup">
        {reasons.map((r) => (
          <ChoiceRow key={r} title={s.reasons[r]} selected={reason === r} onPress={() => setReason(r)} />
        ))}
      </View>
      {drop.isError ? (
        <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
          {errorMessage(drop.error)}
        </AppText>
      ) : null}
    </StepScreen>
  );
}
