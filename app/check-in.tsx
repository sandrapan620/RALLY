import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewNotice } from '@/components/PreviewNotice';
import {
  AppText,
  BottomActionBar,
  Button,
  Card,
  Chip,
  CodeInput,
  EmptyState,
  ScreenBackground,
} from '@/components/ui';
import { usePreviewRole } from '@/lib/devRole';
import { strings } from '@/lib/strings';

type CheckInStage = 'scan' | 'checkedIn' | 'summary';

const checkIn = strings.preview.checkIn;

export default function Screen() {
  const router = useRouter();
  const role = usePreviewRole();
  const [stage, setStage] = useState<CheckInStage>('scan');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [duplicateScan, setDuplicateScan] = useState(false);

  if (role !== 'volunteer') {
    return (
      <ScreenBackground>
        <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
          <EmptyState title={strings.screens.checkIn} body={checkIn.volunteerOnly} />
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  if (stage === 'summary') {
    return (
      <ScreenBackground>
        <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
          <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
            <AppText variant="title1" accessibilityRole="header">
              {checkIn.summaryTitle}
            </AppText>
            <PreviewNotice />
            <Card tone="highlight" className="items-center gap-3 py-7">
              <AppText variant="display" importantForAccessibility="no">
                ✓
              </AppText>
              <AppText variant="title2" className="text-center">
                {checkIn.summaryBody}
              </AppText>
            </Card>
            <Card>
              <AppText variant="headline">{checkIn.shiftTitle}</AppText>
              <AppText>{checkIn.venue}</AppText>
              <AppText tone="ink2">{checkIn.shiftTime}</AppText>
              <View className="flex-row justify-between pt-2">
                <AppText variant="label">{checkIn.summaryCheckIn}</AppText>
                <AppText variant="label" numeric>
                  {checkIn.summaryCheckInTime}
                </AppText>
              </View>
              <View className="flex-row justify-between">
                <AppText variant="label">{checkIn.summaryCheckOut}</AppText>
                <AppText variant="label" numeric>
                  {checkIn.summaryCheckOutTime}
                </AppText>
              </View>
            </Card>
          </ScrollView>
          <BottomActionBar>
            <Button
              label={checkIn.summaryReturn}
              onPress={() => router.replace('/(volunteer)')}
              fullWidth
            />
          </BottomActionBar>
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  if (stage === 'checkedIn') {
    return (
      <ScreenBackground>
        <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
          <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
            <AppText variant="title1" accessibilityRole="header">
              {checkIn.checkedInTitle}
            </AppText>
            <PreviewNotice />
            <Card tone="highlight" className="gap-3">
              <Chip label={checkIn.checkedInTitle} tone="success" glyph="✓" />
              <AppText variant="headline">{checkIn.checkedInAt}</AppText>
              <AppText tone="ink2">{checkIn.checkedInBody}</AppText>
            </Card>
            <Card>
              <AppText variant="headline">{checkIn.shiftTitle}</AppText>
              <AppText>{checkIn.venue}</AppText>
              <AppText tone="ink2">{checkIn.shiftTime}</AppText>
            </Card>
            {duplicateScan ? (
              <Card tone="muted" accessibilityRole="summary">
                <AppText variant="label">{checkIn.duplicateMessage}</AppText>
              </Card>
            ) : null}
          </ScrollView>
          <BottomActionBar>
            <Button
              label={checkIn.checkOut}
              onPress={() => setStage('summary')}
              fullWidth
            />
            <Button
              label={checkIn.duplicateAction}
              onPress={() => setDuplicateScan(true)}
              variant="ghost"
              size="md"
              fullWidth
            />
          </BottomActionBar>
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
          <View className="gap-2">
            <AppText variant="title1" accessibilityRole="header">
              {checkIn.title}
            </AppText>
            <AppText tone="ink2">{checkIn.intro}</AppText>
          </View>

          <PreviewNotice />

          <Card className="gap-3">
            <AppText variant="headline">{checkIn.scannerTitle}</AppText>
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={checkIn.cameraFrameLabel}
              className="h-40 items-center justify-center rounded-tile border-2 border-dashed border-accent bg-surface2"
            >
              <AppText variant="display" importantForAccessibility="no">
                ▦
              </AppText>
            </View>
            <AppText tone="ink2">{checkIn.scannerHint}</AppText>
          </Card>

          <Card>
            <AppText variant="headline">{checkIn.shiftTitle}</AppText>
            <AppText>{checkIn.shiftRole}</AppText>
            <AppText>{checkIn.venue}</AppText>
            <AppText variant="label" tone="ink2">
              {checkIn.shiftTime}
            </AppText>
            <Chip label={checkIn.checkInWindow} tone="next" glyph="◷" />
          </Card>

          <Card className="gap-4">
            <CodeInput
              value={code}
              onChangeText={(value) => {
                setCode(value);
                setCodeError(false);
              }}
              help={checkIn.codeHelp}
              error={codeError ? checkIn.codeError : undefined}
            />
          </Card>

          <Card tone="muted">
            <AppText variant="headline">{checkIn.rulesTitle}</AppText>
            {checkIn.rules.map((rule) => (
              <AppText key={rule} tone="ink2">
                • {rule}
              </AppText>
            ))}
          </Card>
        </ScrollView>
        <BottomActionBar>
          <Button
            label={checkIn.submitCode}
            onPress={() => {
              if (code === checkIn.demoCode) {
                setCodeError(false);
                setStage('checkedIn');
              } else {
                setCodeError(true);
              }
            }}
            fullWidth
          />
        </BottomActionBar>
      </SafeAreaView>
    </ScreenBackground>
  );
}
