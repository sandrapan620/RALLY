import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { StepScreen } from '@/components/layout/StepScreen';
import { ShiftSummaryCard } from '@/components/replacements/ShiftSummaryCard';
import { AppText, Button, Chip, EmptyState, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { AppError, errorMessage } from '@/lib/errors';
import { useMyCoverOffer, useRespondToCover } from '@/lib/queries/replacements';
import { strings } from '@/lib/strings';

const s = strings.replacement;

/**
 * Asked to cover a shift (V3–V4): the exact shift first, then Accept or Decline.
 * The first to accept is held until a lead confirms. Each later state (holding,
 * confirmed, declined, too late) replaces the buttons with one plain message.
 */
export default function CoverRequest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useMyCoverOffer(id);
  const respond = useRespondToCover();

  if (query.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (query.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => query.refetch()} retrying={query.isRefetching} />
      </ScreenBackground>
    );
  }
  if (!query.data) {
    return (
      <ScreenBackground>
        <EmptyState title={s.notFoundTitle} body={s.notFoundBody} />
      </ScreenBackground>
    );
  }

  const { offer, request } = query.data;
  const answer = (accept: boolean) => respond.mutate({ offerId: offer.id, accept });
  const done = <Button label={s.done} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} fullWidth />;
  // An overlap is the one error the volunteer can't fix by retrying.
  const overlapError = respond.error instanceof AppError && respond.error.code === 'SHIFT_OVERLAP';

  if (request.status === 'confirmed' && offer.status === 'accepted') {
    return (
      <StepScreen
        emoji="🎉"
        title={s.confirmedTitle}
        body={s.confirmedBody(request.coverPoints)}
        actions={
          <Button
            label={s.seeShift}
            onPress={() => router.replace({ pathname: '/shift/[id]', params: { id: request.shift.id } })}
            fullWidth
          />
        }
      >
        <ShiftSummaryCard shift={request.shift} />
      </StepScreen>
    );
  }
  if (offer.status === 'accepted') {
    return (
      <StepScreen emoji="🤝" title={s.heldTitle} body={s.heldBody(request.shift.leadName)} actions={done}>
        <ShiftSummaryCard shift={request.shift} />
      </StepScreen>
    );
  }
  if (offer.status === 'declined') {
    return <StepScreen emoji="👍" title={s.declinedTitle} actions={done} />;
  }
  if (offer.status === 'too_late' || request.status !== 'open') {
    return <StepScreen emoji="🙌" title={s.tooLateTitle} actions={done} />;
  }

  return (
    <StepScreen
      title={s.askTitle}
      body={s.askedBy(offer.sentByName)}
      actions={
        <>
          {respond.isError ? (
            <AppText variant="label" tone="ink2" accessibilityLiveRegion="polite">
              {errorMessage(respond.error)}
            </AppText>
          ) : null}
          <Button
            label={s.accept}
            onPress={() => answer(true)}
            loading={respond.isPending && respond.variables?.accept === true}
            disabled={respond.isPending || overlapError}
            fullWidth
          />
          <View className="items-center">
            <Button
              label={s.decline}
              variant="ghost"
              size="md"
              onPress={() => answer(false)}
              loading={respond.isPending && respond.variables?.accept === false}
              disabled={respond.isPending}
            />
          </View>
        </>
      }
    >
      <ShiftSummaryCard shift={request.shift} />
      <Chip tone="points" glyph="★" label={s.pointsOnConfirm(request.coverPoints)} />
    </StepScreen>
  );
}
