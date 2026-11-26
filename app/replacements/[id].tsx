import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CandidateRow } from '@/components/replacements/CandidateRow';
import { ReplacementStatusChip } from '@/components/replacements/ReplacementStatusChip';
import { ShiftSummaryCard } from '@/components/replacements/ShiftSummaryCard';
import {
  AppText,
  BottomActionBar,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenBackground,
  type ChipTone,
} from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { formatTimeRange } from '@/lib/format';
import type { OfferStatus, ReplacementRequest } from '@/lib/mock/replacements';
import {
  useConfirmCover,
  useReplacementCandidates,
  useReplacementRequest,
  useSendCoverRequests,
} from '@/lib/queries/replacements';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';

const s = strings.replacement;

const offerLook: Record<OfferStatus, { tone: ChipTone; glyph: string }> = {
  sent: { tone: 'neutral', glyph: '◷' },
  accepted: { tone: 'success', glyph: '✓' },
  declined: { tone: 'neutral', glyph: '✕' },
  too_late: { tone: 'neutral', glyph: '–' },
};

/**
 * One dropped shift, for a lead or manager (M6). Open: pick eligible volunteers
 * and ask them. Held: confirm the one who accepted first. Covered: who and by whom.
 * "One tap from a dropped shift to sending replacement requests" (PRD 4.3).
 */
export default function ReplacementRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useReplacementRequest(id);

  if (request.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (request.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => request.refetch()} retrying={request.isRefetching} />
      </ScreenBackground>
    );
  }
  if (!request.data) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFoundTitle} body={s.notFoundBody} />
      </ScreenBackground>
    );
  }

  return <RequestBody request={request.data} refreshing={request.isRefetching} onRefresh={() => void request.refetch()} />;
}

type RequestBodyProps = { request: ReplacementRequest; refreshing: boolean; onRefresh: () => void };

function RequestBody({ request, refreshing, onRefresh }: RequestBodyProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const candidates = useReplacementCandidates(request.id, request.status === 'open');
  const send = useSendCoverRequests();
  const confirm = useConfirmCover();
  const accepted = request.offers.find((o) => o.status === 'accepted');

  const toggle = (volunteerId: string) =>
    setPicked((list) => (list.includes(volunteerId) ? list.filter((v) => v !== volunteerId) : [...list, volunteerId]));

  const eligible = (candidates.data ?? []).filter((c) => c.eligible);
  const busy = (candidates.data ?? []).filter((c) => c.conflict && !c.offerStatus);

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['left', 'right']}>
        <ScrollView
          contentContainerClassName="gap-5 p-6"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          <View className="gap-2">
            <ReplacementStatusChip status={request.status} />
            <AppText variant="title1" accessibilityRole="header">
              {request.shift.roleName}
            </AppText>
            <AppText>{s.dropped(request.droppedByName, strings.drop.reasons[request.reason])}</AppText>
          </View>

          {request.status === 'held' && accepted ? (
            <Card tone="highlight" accessibilityRole="alert">
              <AppText variant="headline">✓ {s.heldBanner(accepted.volunteerName)}</AppText>
            </Card>
          ) : null}
          {request.status === 'confirmed' && accepted ? (
            <Card tone="muted">
              <AppText variant="headline">✓ {s.confirmedBanner(accepted.volunteerName, request.confirmedByName ?? '')}</AppText>
            </Card>
          ) : null}

          <ShiftSummaryCard shift={request.shift} />

          {request.status === 'open' ? (
            <View className="gap-3">
              <AppText variant="headline" accessibilityRole="header">
                {s.pickTitle}
              </AppText>
              {candidates.isPending ? (
                <LoadingState />
              ) : candidates.isError ? (
                <ErrorState onRetry={() => candidates.refetch()} retrying={candidates.isRefetching} />
              ) : eligible.length === 0 ? (
                <AppText>{s.noneEligible}</AppText>
              ) : (
                <View className="gap-2">
                  {eligible.map((c) => (
                    <CandidateRow key={c.id} candidate={c} selected={picked.includes(c.id)} onToggle={() => toggle(c.id)} />
                  ))}
                </View>
              )}
              {busy.length > 0 ? (
                <View className="gap-2 pt-2">
                  <AppText variant="label" tone="ink2">
                    {s.busyTitle}
                  </AppText>
                  {busy.map((c) => (
                    <View key={c.id} className="gap-0.5 rounded-tile bg-surface2 px-4 py-3">
                      <AppText variant="bodyStrong" tone="ink2">
                        {c.name}
                      </AppText>
                      {c.conflict ? (
                        <AppText variant="label" tone="ink2" numeric>
                          {s.busy(c.conflict.roleName, formatTimeRange(c.conflict.startsAt, c.conflict.endsAt))}
                        </AppText>
                      ) : null}
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          {request.offers.length > 0 ? (
            <View className="gap-2">
              <AppText variant="headline" accessibilityRole="header">
                {s.askedTitle}
              </AppText>
              {request.offers.map((offer) => (
                <View
                  key={offer.id}
                  className="min-h-[56px] flex-row items-center justify-between gap-3 rounded-tile border border-line bg-surface px-4 py-2"
                >
                  <AppText variant="bodyStrong" className="flex-1">
                    {offer.volunteerName}
                  </AppText>
                  <Chip label={s.offerStatus[offer.status]} tone={offerLook[offer.status].tone} glyph={offerLook[offer.status].glyph} />
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>

        {request.status === 'open' ? (
          <BottomActionBar>
            {send.isError ? (
              <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
                {errorMessage(send.error)}
              </AppText>
            ) : null}
            <Button
              label={s.send(picked.length)}
              onPress={() =>
                send.mutate({ requestId: request.id, volunteerIds: picked }, { onSuccess: () => setPicked([]) })
              }
              disabled={picked.length === 0}
              loading={send.isPending}
              fullWidth
            />
          </BottomActionBar>
        ) : null}
        {request.status === 'held' && accepted ? (
          <BottomActionBar>
            {confirm.isError ? (
              <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
                {errorMessage(confirm.error)}
              </AppText>
            ) : null}
            <Button
              label={s.confirm(accepted.volunteerName)}
              onPress={() => confirm.mutate(request.id)}
              loading={confirm.isPending}
              fullWidth
            />
          </BottomActionBar>
        ) : null}
      </SafeAreaView>
    </ScreenBackground>
  );
}
