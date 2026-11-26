import { useState } from 'react';

import { AppText, Button, Card, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import type { Incident } from '@/lib/mock/incidents';
import { useSendInstruction } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';

const s = strings.incidents.triage;

/** Manager: send the reporter an instruction. It shows in their timeline (and pushes, once BE lands). */
export function TriageInstructionCard({ incident }: { incident: Incident }) {
  const [note, setNote] = useState('');
  const send = useSendInstruction();

  const submit = () =>
    send.mutate(
      { id: incident.id, note },
      { onSuccess: () => setNote('') },
    );

  return (
    <Card>
      <AppText variant="headline">{s.instructionTitle}</AppText>
      <TextField
        label={s.instructionLabel}
        placeholder={s.instructionPlaceholder}
        value={note}
        onChangeText={(text) => {
          setNote(text);
          if (send.isSuccess) send.reset();
        }}
        multiline
        textAlignVertical="top"
      />
      <Button
        label={s.sendInstruction}
        variant="secondary"
        size="md"
        onPress={submit}
        loading={send.isPending}
        disabled={note.trim().length === 0}
        fullWidth
      />
      {send.isSuccess ? (
        <AppText variant="label" tone="success" accessibilityLiveRegion="polite">
          ✓ {s.instructionSent}
        </AppText>
      ) : null}
      {send.isError ? (
        <AppText variant="label" tone="danger" accessibilityLiveRegion="polite">
          {errorMessage(send.error)}
        </AppText>
      ) : null}
    </Card>
  );
}
