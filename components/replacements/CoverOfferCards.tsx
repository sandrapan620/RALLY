import { IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, PressableScale } from '@/components/ui';
import { formatDayShort, formatTimeRange } from '@/lib/format';
import type { CoverOffer } from '@/lib/mock/replacements';
import { useMyCoverOffers } from '@/lib/queries/replacements';
import { strings } from '@/lib/strings';
import { colors, shadow } from '@/lib/theme';

const s = strings.replacement;

/**
 * Volunteer Home: cover requests waiting for an answer, and shifts the
 * volunteer is holding until a lead confirms. Renders nothing when there are
 * none, or while loading or on error (Home's own states cover the screen).
 */
export function CoverOfferCards() {
  const offers = useMyCoverOffers();
  const active = (offers.data ?? []).filter(
    ({ offer, request }) =>
      (offer.status === 'sent' && request.status === 'open') || (offer.status === 'accepted' && request.status === 'held'),
  );
  if (active.length === 0) return null;

  return (
    <View className="gap-3">
      {active.map((item) => (
        <OfferCard key={item.offer.id} item={item} />
      ))}
    </View>
  );
}

function OfferCard({ item }: { item: CoverOffer }) {
  const { offer, request } = item;
  const held = offer.status === 'accepted';
  const when = `${formatDayShort(request.shift.startsAt)}, ${formatTimeRange(request.shift.startsAt, request.shift.endsAt)}`;

  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/cover/[id]', params: { id: offer.id } })}
      accessibilityRole="button"
      accessibilityLabel={held ? s.offerCardHeldA11y(request.shift.roleName, when) : s.offerCardA11y(request.shift.roleName, when)}
      className="flex-row items-center gap-3 rounded-card bg-peachTint p-4"
      style={{ boxShadow: shadow.card }}
    >
      <AppText variant="title2" importantForAccessibility="no">
        {held ? '🤝' : '🙋'}
      </AppText>
      <View className="flex-1 gap-0.5">
        <AppText variant="headline">{held ? s.offerCardHeld : s.offerCardTitle}</AppText>
        <AppText variant="bodyStrong">{request.shift.roleName}</AppText>
        <AppText tone="ink2" numeric>
          {when}
        </AppText>
      </View>
      <IconChevronRight color={colors.ink2} size={22} />
    </PressableScale>
  );
}
