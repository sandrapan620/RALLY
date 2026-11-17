import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewNotice } from '@/components/PreviewNotice';
import { AppText, Card, ScreenBackground } from '@/components/ui';
import { strings } from '@/lib/strings';

export default function Screen() {
  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-4">
          <AppText variant="title1" accessibilityRole="header">
            {strings.preview.points.title}
          </AppText>

          <PreviewNotice />

          <Card tone="highlight" className="items-center gap-1 py-7">
            <AppText variant="label">{strings.preview.points.balanceLabel}</AppText>
            <AppText variant="display" numeric>
              {strings.preview.points.balance}
            </AppText>
            <AppText variant="headline">{strings.preview.points.balanceUnit}</AppText>
            <AppText tone="ink2" className="pt-2 text-center">
              {strings.preview.points.explanation}
            </AppText>
          </Card>

          <View className="gap-3">
            <View className="flex-row items-center justify-between gap-2">
              <AppText variant="title2">{strings.preview.points.historyTitle}</AppText>
              <AppText variant="caption" tone="ink2">
                {strings.preview.points.sampleLabel}
              </AppText>
            </View>
            {strings.preview.points.entries.map((entry) => (
              <Card key={entry.id} className="flex-row items-center justify-between gap-4">
                <View className="flex-1 gap-1">
                  <AppText variant="headline">{entry.title}</AppText>
                  <AppText variant="label" tone="ink2">
                    {entry.detail}
                  </AppText>
                </View>
                <View className="rounded-pill bg-pointsSoft px-3 py-2">
                  <AppText variant="headline" numeric>
                    {entry.points}
                  </AppText>
                </View>
              </Card>
            ))}
          </View>

          <Card tone="muted">
            <AppText variant="label">{strings.preview.points.noDeductions}</AppText>
            <AppText variant="label" tone="ink2">
              {strings.preview.points.sampleNotice}
            </AppText>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
