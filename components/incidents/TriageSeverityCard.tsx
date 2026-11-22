import { useState } from 'react';

import { AppText, Button, Card } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import type { Incident } from '@/lib/mock/incidents';
import { effectiveSeverity, useConfirmSeverity } from '@/lib/queries/incidents';
import { strings } from '@/lib/strings';
import type { Severity } from '@/lib/theme';
import { SeverityPicker } from './SeverityPicker';

const s = strings.incidents.triage;

/** Manager: confirm the reporter's severity, or pick a different one and confirm that. */
export function TriageSeverityCard({ incident }: { incident: Incident }) {
  const [picked, setPicked] = useState<Severity>(effectiveSeverity(incident));
  const confirm = useConfirmSeverity();
  const unchanged = incident.confirmedSeverity === picked;
  const label =
    picked === incident.reportedSeverity || unchanged ? s.confirmSeverity : s.changeSeverity(strings.ui.severity[picked]);

  return (
    <Card>
      <AppText variant="headline">{s.severityTitle}</AppText>
      <SeverityPicker value={picked} onChange={setPicked} />
      <Button
        label={label}
        variant="secondary"
        size="md"
        onPress={() => confirm.mutate({ id: incident.id, severity: picked })}
        loading={confirm.isPending}
        disabled={unchanged}
        fullWidth
      />
      {confirm.isError ? (
        <AppText variant="label" tone="danger" accessibilityLiveRegion="polite">
          {errorMessage(confirm.error)}
        </AppText>
      ) : null}
    </Card>
  );
}
