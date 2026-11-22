import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevScenarioSwitch } from '@/components/DevScenarioSwitch';
import { ScreenHeader, TAB_SCREEN_CONTENT } from '@/components/layout/ScreenHeader';
import { ChoiceChips } from '@/components/manage/ChoiceChips';
import { AppText, Button, Card, ErrorState, LoadingState, ScreenBackground } from '@/components/ui';
import { setPreviewRole, usePreviewRole } from '@/lib/devRole';
import type { Role } from '@/lib/mock/manage';
import { useProfile } from '@/lib/queries/manage';
import { strings } from '@/lib/strings';
import { colors } from '@/lib/theme';
import { ProfileLinkRow } from './ProfileLinkRow';

const s = strings.profile;

/**
 * Profile for every role: who and where, an alerts switch, a role switcher only
 * for people with more than one role (PRD 4.1), manager tools, and sign out.
 */
export function ProfileScreen() {
  const role = usePreviewRole() ?? 'volunteer';
  const profile = useProfile();
  // TODO(push task): read and save the real notification setting (push_tokens).
  const [alerts, setAlerts] = useState(true);

  if (profile.isPending) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }
  if (profile.isError) {
    return (
      <ScreenBackground>
        <ErrorState onRetry={() => profile.refetch()} retrying={profile.isRefetching} />
      </ScreenBackground>
    );
  }

  const data = profile.data;

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <ScrollView contentContainerClassName={TAB_SCREEN_CONTENT}>
          <ScreenHeader title={data.name} subtitle={strings.roles[role]} />

          <Card>
            {data.groupName ? <AppText variant="bodyStrong">{data.groupName}</AppText> : null}
            <AppText tone="ink2">{s.at(data.eventName, data.venueName)}</AppText>
          </Card>

          <View className="min-h-[56px] flex-row items-center justify-between rounded-tile bg-surface px-4">
            <AppText variant="bodyStrong">{s.alerts}</AppText>
            <Switch
              value={alerts}
              onValueChange={setAlerts}
              accessibilityLabel={s.alerts}
              trackColor={{ true: colors.primary, false: colors.line }}
              thumbColor={colors.surface}
            />
          </View>

          {data.roles.length > 1 ? (
            <View className="gap-2">
              <AppText variant="label">{s.switchRole}</AppText>
              <ChoiceChips<Role>
                options={data.roles.map((r) => ({ value: r, label: strings.roles[r] }))}
                value={role}
                onChange={(next) => setPreviewRole(next)}
              />
            </View>
          ) : null}

          {role === 'manager' ? (
            <View className="gap-2">
              <ProfileLinkRow emoji="👥" label={s.groups} onPress={() => router.push('/manage/groups')} />
              <ProfileLinkRow emoji="⭐" label={s.points} onPress={() => router.push('/manage/points')} />
            </View>
          ) : null}

          <Button label={s.signOut} variant="secondary" onPress={() => setPreviewRole(null)} fullWidth />

          {__DEV__ ? (
            <View className="gap-3 pt-4">
              <AppText variant="label" tone="ink2">
                {s.developer}
              </AppText>
              <Button label={strings.demo.open} variant="secondary" onPress={() => router.push('/demo')} fullWidth />
              {role === 'volunteer' ? <DevScenarioSwitch /> : null}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
