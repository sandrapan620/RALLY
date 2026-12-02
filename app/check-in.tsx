import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  BottomActionBar,
  Button,
  Card,
  Chip,
  CodeInput,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  ScreenBackground,
} from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { formatTime, formatTimeRange } from '@/lib/format';
import type { Shift } from '@/lib/mock/api';
import { useCheckIn, useCheckInStatus, useCheckOut } from '@/lib/queries/checkIn';
import { useTodayShift } from '@/lib/queries/shifts';
import { strings } from '@/lib/strings';
import { TaskAwardFeedback } from '@/components/tasks/TaskAwardFeedback';

const s = strings.preview.checkIn;
const CHECK_IN_OPENS_MIN = 30;

/**
 * QR / short-code check-in for today's shift. Opens as a fullScreenModal, which
 * can't be swiped away on iOS, so every state has a Close button.
 */
export default function CheckInScreen() {
  const router = useRouter();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const shift = useTodayShift();
  const status = useCheckInStatus(shift.today?.id);

  if (shift.isPending || (shift.today && status.isPending)) {
    return (
      <Frame onClose={close}>
        <LoadingState />
      </Frame>
    );
  }
  if (shift.isError || status.isError) {
    const retry = () => (shift.isError ? shift.refetch() : status.refetch());
    return (
      <Frame onClose={close}>
        <ErrorState onRetry={retry} retrying={shift.isRefetching || status.isRefetching} />
      </Frame>
    );
  }
  if (!shift.today) {
    return (
      <Frame onClose={close}>
        <EmptyState title={s.noShiftTitle} body={s.noShiftBody} />
      </Frame>
    );
  }

  const checkIn = status.data;
  if (checkIn?.checkedOutAt) {
    return (
      <Summary
        shift={shift.today}
        checkedInAt={checkIn.checkedInAt}
        checkedOutAt={checkIn.checkedOutAt}
        onClose={close}
        onDone={() => router.replace('/')}
      />
    );
  }
  if (checkIn) {
    return <CheckedIn shift={shift.today} checkedInAt={checkIn.checkedInAt} onClose={close} />;
  }
  return <Scan shift={shift.today} onClose={close} />;
}

function Frame({ onClose, children, footer }: { onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <View className="h-14 items-end justify-center px-4">
          <IconButton
            icon={<AppText variant="headline">✕</AppText>}
            onPress={onClose}
            accessibilityLabel={s.close}
          />
        </View>
        {children}
        {footer}
      </SafeAreaView>
    </ScreenBackground>
  );
}

function ShiftCard({ shift, showWindow = false }: { shift: Shift; showWindow?: boolean }) {
  const opens = new Date(new Date(shift.startsAt).getTime() - CHECK_IN_OPENS_MIN * 60_000).toISOString();
  return (
    <Card>
      <AppText variant="headline">{shift.roleName}</AppText>
      <AppText>{shift.venueName}</AppText>
      <AppText variant="label" tone="ink2">
        {formatTimeRange(shift.startsAt, shift.endsAt)}
      </AppText>
      {showWindow ? <Chip label={s.window(formatTime(opens), formatTime(shift.endsAt))} tone="next" glyph="◷" /> : null}
    </Card>
  );
}

function Scan({ shift, onClose }: { shift: Shift; onClose: () => void }) {
  const [code, setCode] = useState('');
  const checkIn = useCheckIn(shift.id);

  return (
    <Frame
      onClose={onClose}
      footer={
        <BottomActionBar>
          <Button
            label={s.submitCode}
            onPress={() => checkIn.mutate(code)}
            loading={checkIn.isPending}
            disabled={code.length !== 6}
            fullWidth
          />
        </BottomActionBar>
      }
    >
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-2">
        <View className="gap-2">
          <AppText variant="title1" accessibilityRole="header">
            {s.title}
          </AppText>
          <AppText tone="ink2">{s.intro}</AppText>
        </View>

        <Card className="gap-3">
          <AppText variant="headline">{s.scannerTitle}</AppText>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={s.cameraFrameLabel}
            className="h-40 items-center justify-center rounded-tile border-2 border-dashed border-accent bg-surface2"
          >
            <AppText variant="display" importantForAccessibility="no">
              ▦
            </AppText>
          </View>
          <AppText tone="ink2">{s.scannerHint}</AppText>
        </Card>

        <ShiftCard shift={shift} showWindow />

        <Card className="gap-4">
          <CodeInput
            value={code}
            onChangeText={(value) => {
              setCode(value);
              checkIn.reset();
            }}
            help={s.codeHelp}
            error={checkIn.isError ? errorMessage(checkIn.error) : undefined}
          />
        </Card>

        <Card tone="muted">
          <AppText variant="headline">{s.rulesTitle}</AppText>
          {s.rules.map((rule) => (
            <AppText key={rule} tone="ink2">
              • {rule}
            </AppText>
          ))}
        </Card>
      </ScrollView>
    </Frame>
  );
}

function CheckedIn({ shift, checkedInAt, onClose }: { shift: Shift; checkedInAt: string; onClose: () => void }) {
  const [scannedAgain, setScannedAgain] = useState(false);
  const checkOut = useCheckOut(shift.id);

  return (
    <Frame
      onClose={onClose}
      footer={
        <BottomActionBar>
          <Button label={s.checkOut} onPress={() => checkOut.mutate()} loading={checkOut.isPending} fullWidth />
          <Button label={s.duplicateAction} onPress={() => setScannedAgain(true)} variant="ghost" size="md" fullWidth />
        </BottomActionBar>
      }
    >
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-2">
        <AppText variant="title1" accessibilityRole="header">
          {s.checkedInTitle}
        </AppText>
        <Card tone="highlight" className="gap-3">
          <Chip label={s.checkedInTitle} tone="success" glyph="✓" />
          <AppText variant="headline">{s.checkedInAt(formatTime(checkedInAt))}</AppText>
          <AppText tone="ink2">{s.checkedInBody}</AppText>
        </Card>
        <ShiftCard shift={shift} />
        {scannedAgain ? (
          <Card tone="muted" accessibilityLiveRegion="polite">
            <AppText variant="label">{s.duplicateMessage}</AppText>
          </Card>
        ) : null}
        {checkOut.isError ? (
          <AppText variant="label" accessibilityLiveRegion="polite">
            {errorMessage(checkOut.error)}
          </AppText>
        ) : null}
      </ScrollView>
    </Frame>
  );
}

type SummaryProps = {
  shift: Shift;
  checkedInAt: string;
  checkedOutAt: string;
  onClose: () => void;
  onDone: () => void;
};

function Summary({ shift, checkedInAt, checkedOutAt, onClose, onDone }: SummaryProps) {
  return (
    <Frame
      onClose={onClose}
      footer={
        <BottomActionBar>
          <Button label={s.summaryReturn} onPress={onDone} fullWidth />
        </BottomActionBar>
      }
    >
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-2">
        <AppText variant="title1" accessibilityRole="header">
          {s.summaryTitle}
        </AppText>
        <Card tone="highlight" className="items-center gap-3 py-7">
          <AppText variant="display" importantForAccessibility="no">
            ✓
          </AppText>
          <AppText variant="title2" className="text-center">
            {s.summaryBody}
          </AppText>
        </Card>
        <Card>
          <AppText variant="headline">{shift.roleName}</AppText>
          <AppText>{shift.venueName}</AppText>
          <View className="flex-row justify-between pt-2">
            <AppText variant="label">{s.summaryCheckIn}</AppText>
            <AppText variant="label" numeric>
              {formatTime(checkedInAt)}
            </AppText>
          </View>
          <View className="flex-row justify-between">
            <AppText variant="label">{s.summaryCheckOut}</AppText>
            <AppText variant="label" numeric>
              {formatTime(checkedOutAt)}
            </AppText>
          </View>
        </Card>
      </ScrollView>
      <TaskAwardFeedback />
    </Frame>
  );
}
