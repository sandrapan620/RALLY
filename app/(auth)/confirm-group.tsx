import { router } from 'expo-router';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, Card, ErrorState, LoadingState } from '@/components/ui';
import { useMyGroup } from '@/lib/queries/onboarding';
import { onboardingStep } from '@/lib/onboardingSteps';
import { strings } from '@/lib/strings';

/** Group confirmation. Joining the group also joins its chat channel (BE-07). */
export default function ConfirmGroup() {
  const s = strings.onboarding.group;
  const group = useMyGroup();

  return (
    <StepScreen
      step={onboardingStep('confirmGroup')}
      emoji="🎉"
      title={s.title}
      actions={
        <Button
          label={s.confirm}
          onPress={() => router.push('/notifications')}
          disabled={!group.data}
          fullWidth
        />
      }
    >
      {group.isPending ? (
        <LoadingState />
      ) : group.isError ? (
        <ErrorState onRetry={() => group.refetch()} retrying={group.isRefetching} />
      ) : (
        <Card tone="highlight" className="gap-4 p-5">
          <AppText variant="title2">{group.data.name}</AppText>
          <Row label={s.lead} value={group.data.leadName} />
          <Row label={s.venue} value={group.data.venueName} />
        </Card>
      )}
    </StepScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="label" tone="ink2">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}
