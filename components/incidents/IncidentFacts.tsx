import { Image, View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import { formatDayShort, formatTime } from '@/lib/format';
import { ME_ID, type Incident } from '@/lib/mock/incidents';
import { strings } from '@/lib/strings';

const s = strings.incidents.detail;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-0.5">
      <AppText variant="label" tone="ink2">
        {label}
      </AppText>
      <AppText>{value}</AppText>
    </View>
  );
}

type IncidentFactsProps = {
  incident: Incident;
  /** Managers see coordinates; the reporter only sees that a location was sent. */
  showCoordinates: boolean;
};

/** What was reported: description, where, when, who, location and photo. */
export function IncidentFacts({ incident, showCoordinates }: IncidentFactsProps) {
  const reporter = incident.reporterId === ME_ID ? s.you : incident.reporterName;
  const location = incident.location
    ? showCoordinates
      ? `${s.locationAttached} · ${s.coordinates(incident.location.latitude, incident.location.longitude)}`
      : s.locationAttached
    : s.noLocation;

  return (
    <Card className="gap-4">
      {incident.description ? <Fact label={s.description} value={incident.description} /> : null}
      {incident.whereText ? <Fact label={s.where} value={incident.whereText} /> : null}
      <Fact label={s.when} value={`${formatDayShort(incident.createdAt)}, ${formatTime(incident.createdAt)}`} />
      <Fact label={s.reportedBy} value={reporter} />
      <Fact label={s.location} value={location} />
      {incident.photoUri ? (
        <View className="gap-2">
          <AppText variant="label" tone="ink2">
            {s.photo}
          </AppText>
          <Image
            source={{ uri: incident.photoUri }}
            className="h-56 w-full rounded-tile"
            resizeMode="cover"
            accessibilityLabel={strings.incidents.new.photoA11y}
            accessibilityIgnoresInvertColors
          />
          <AppText variant="label" tone="ink2">
            {s.photoPrivate}
          </AppText>
        </View>
      ) : null}
    </Card>
  );
}
