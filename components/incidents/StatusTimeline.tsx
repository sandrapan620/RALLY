import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { formatTimeAgo } from '@/lib/format';
import { STATUS_ORDER, type Incident } from '@/lib/mock/incidents';
import { strings } from '@/lib/strings';

const s = strings.incidents.detail;

type StepState = 'done' | 'current' | 'upcoming';

/**
 * Submitted → Under review → In progress → Resolved (PRD V9), as a vertical
 * timeline. Each step shows a glyph (✓ ● ○) and its time, so state isn't color-only.
 */
export function StatusTimeline({ incident }: { incident: Incident }) {
  const currentIndex = STATUS_ORDER.indexOf(incident.status);
  const reachedAt = (status: string) => incident.updates.find((u) => u.kind === 'status' && u.status === status)?.at;

  return (
    <View>
      {STATUS_ORDER.map((status, index) => {
        const state: StepState =
          index < currentIndex || incident.status === 'resolved' ? 'done' : index === currentIndex ? 'current' : 'upcoming';
        const label = strings.incidents.status[status];
        const at = reachedAt(status);
        const time = at ? formatTimeAgo(at) : undefined;
        const last = index === STATUS_ORDER.length - 1;
        const stateLabel = state === 'done' ? s.stepDone : state === 'current' ? s.stepCurrent : s.stepUpcoming;

        return (
          <View
            key={status}
            className="flex-row gap-3"
            accessible
            accessibilityLabel={s.stepA11y(label, stateLabel, state === 'upcoming' ? undefined : time)}
          >
            <View className="w-8 items-center">
              <View
                className={`h-8 w-8 items-center justify-center rounded-pill ${
                  state === 'done' ? 'bg-success' : state === 'current' ? 'border-[3px] border-ink bg-surface' : 'border-[1.5px] border-line bg-surface'
                }`}
              >
                <AppText variant="label" tone={state === 'done' ? 'onPrimary' : 'ink'} importantForAccessibility="no">
                  {state === 'done' ? '✓' : state === 'current' ? '●' : ''}
                </AppText>
              </View>
              {last ? null : (
                <View className={`w-[2px] flex-1 ${index < currentIndex ? 'bg-success' : 'bg-line'}`} style={{ minHeight: 20 }} />
              )}
            </View>
            <View className={`flex-1 gap-0.5 ${last ? '' : 'pb-4'}`}>
              <AppText variant="bodyStrong" tone={state === 'upcoming' ? 'ink2' : 'ink'}>
                {label}
              </AppText>
              {time && state !== 'upcoming' ? (
                <AppText variant="label" tone="ink2" numeric>
                  {time}
                </AppText>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
