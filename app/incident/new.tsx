import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { Call911Prompt } from '@/components/incidents/Call911Prompt';
import { IncidentTypeGrid } from '@/components/incidents/IncidentTypeGrid';
import { PhotoField } from '@/components/incidents/PhotoField';
import { SeverityPicker } from '@/components/incidents/SeverityPicker';
import { StepScreen } from '@/components/layout/StepScreen';
import { AppText, Button, TextField } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import type { IncidentType } from '@/lib/mock/incidents';
import { useSubmitIncident } from '@/lib/queries/incidents';
import { newRequestId } from '@/lib/requestId';
import { strings } from '@/lib/strings';
import type { Severity } from '@/lib/theme';

const s = strings.incidents.new;

/** PRD 8.1: medical or safety at high/critical shows "Call 911" before the rest of the form. */
function shows911(type: IncidentType | null, severity: Severity | null): boolean {
  return (type === 'medical' || type === 'safety') && (severity === 'high' || severity === 'critical');
}

/**
 * Report an incident (V7–V8). Sendable in three taps from here: type, severity, Send.
 * Everything else is optional. Never shows "sent" until the server returns the
 * saved report; on failure everything typed stays, and a retry reuses the same
 * request_id so the server can drop a duplicate.
 */
export default function NewIncident() {
  const [type, setType] = useState<IncidentType | null>(null);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [description, setDescription] = useState('');
  const [whereText, setWhereText] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  // One id per report: retries of this report reuse it.
  const requestId = useRef(newRequestId()).current;
  const submit = useSubmitIncident();

  const ready = type !== null && severity !== null;

  const send = () => {
    if (!type || !severity) return;
    submit.mutate(
      { type, severity, description, whereText, photoUri, requestId },
      { onSuccess: (incident) => router.replace({ pathname: '/incident/[id]', params: { id: incident.id, sent: '1' } }) },
    );
  };

  return (
    <StepScreen
      nav="close"
      title={s.title}
      actions={
        <>
          {submit.isError ? (
            <AppText variant="label" tone="danger" accessibilityLiveRegion="assertive">
              {errorMessage(submit.error)}
            </AppText>
          ) : null}
          <Button
            label={submit.isError ? s.retry : s.send}
            variant="danger"
            onPress={send}
            disabled={!ready}
            loading={submit.isPending}
            accessibilityHint={s.sendA11yHint}
            fullWidth
          />
        </>
      }
    >
      <View className="gap-3">
        <AppText variant="headline">{s.typeLabel}</AppText>
        <IncidentTypeGrid value={type} onChange={setType} />
      </View>

      <View className="gap-3">
        <AppText variant="headline">{s.severityLabel}</AppText>
        <SeverityPicker value={severity} onChange={setSeverity} />
      </View>

      {/* Right under severity, where the volunteer is looking, and before the optional details. */}
      {shows911(type, severity) ? <Call911Prompt /> : null}

      <View className="gap-4">
        <AppText variant="headline">{s.detailsLabel}</AppText>
        <TextField
          label={s.descriptionLabel}
          placeholder={s.descriptionPlaceholder}
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
        />
        <TextField label={s.whereLabel} placeholder={s.wherePlaceholder} value={whereText} onChangeText={setWhereText} />
        <PhotoField uri={photoUri} onChange={setPhotoUri} />
        <AppText variant="label" tone="ink2">
          📍 {s.locationNote}
        </AppText>
      </View>
    </StepScreen>
  );
}
