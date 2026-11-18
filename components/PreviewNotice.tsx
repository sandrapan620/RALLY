import { AppText, Card } from '@/components/ui';
import { strings } from '@/lib/strings';

export function PreviewNotice() {
  return (
    <Card tone="muted">
      <AppText variant="label">{strings.preview.notice}</AppText>
    </Card>
  );
}
