import { router } from 'expo-router';
import { useState } from 'react';

import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { useCreateGroup } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';

const s = strings.groups;

/** Manager: create a group. Its chat channel is created with it. */
export default function NewGroup() {
  const [name, setName] = useState('');
  const create = useCreateGroup();

  return (
    <StepScreen
      nav="close"
      title={s.new}
      actions={
        <>
          {create.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(create.error)}
            </AppText>
          ) : null}
          <Button
            label={s.create}
            onPress={() =>
              create.mutate(name, {
                onSuccess: (group) => router.replace({ pathname: '/manage/groups/[id]', params: { id: group.id } }),
              })
            }
            loading={create.isPending}
            disabled={!name.trim()}
            fullWidth
          />
        </>
      }
    >
      <TextField label={s.name} placeholder={s.namePlaceholder} value={name} onChangeText={setName} autoFocus />
    </StepScreen>
  );
}
