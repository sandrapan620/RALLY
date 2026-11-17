import { AppText, Card } from '@/components/ui';
import { strings } from '@/lib/strings';

export function OnboardingPreviewNotice() {
  return (
    <Card tone="muted">
      <AppText variant="label">{strings.preview.onboarding.previewNotice}</AppText>
    </Card>
  );
}
