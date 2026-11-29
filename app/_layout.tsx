import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ReportIncidentHeaderButton } from '@/components/ReportIncidentHeaderButton';
import { usePreviewRole } from '@/lib/devRole';
import { useRallyFonts } from '@/lib/fonts';
import { queryClient } from '@/lib/queryClient';
import { strings } from '@/lib/strings';
import { colors, fonts } from '@/lib/theme';

// Keep the splash screen up until the fonts are ready, so text never flashes in the system font.
SplashScreen.preventAutoHideAsync();

/**
 * Root layout: providers + which route groups are reachable.
 * Only one role group is enabled at a time, so shared routes like
 * /(volunteer)/chat and /(manager)/chat never compete for the same URL.
 */
export default function RootLayout() {
  const role = usePreviewRole();
  const signedIn = role !== null;
  const canReport = role === 'volunteer' || role === 'lead';
  const [fontsLoaded, fontError] = useRallyFonts();
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // If a font fails to load we still show the app (with system fonts) rather than hang on the splash.
  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: fonts.bodySemibold, color: colors.ink },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
          // PRD 4.1: volunteers and leads can report from any screen. Tabs get a floating button instead.
          headerRight: canReport ? () => <ReportIncidentHeaderButton /> : undefined,
        }}
      >
        {/* TEMPORARY (presentation demo): reachable signed in or out. */}
        <Stack.Screen name="demo" options={{ headerRight: undefined }} />

        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected guard={role === 'volunteer'}>
          <Stack.Screen name="(volunteer)" />
        </Stack.Protected>
        <Stack.Protected guard={role === 'lead'}>
          <Stack.Screen name="(lead)" />
        </Stack.Protected>
        <Stack.Protected guard={role === 'manager'}>
          <Stack.Screen name="(manager)" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="shift/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="cant-make-it/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="task/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="incident/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="incident/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="chat/new" options={{ headerShown: true, title: strings.preview.chat.searchTitle }} />
          <Stack.Screen name="chat/[conversationId]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="check-in" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="cover/[id]" />
        </Stack.Protected>

        {/* Leads (their group) and managers (the venue) find and confirm cover. */}
        <Stack.Protected guard={role === 'lead' || role === 'manager'}>
          <Stack.Screen name="replacements/index" options={{ headerShown: true, title: strings.replacement.listTitle }} />
          <Stack.Screen name="replacements/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="manage/shift/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="manage/task/[id]" options={{ presentation: 'modal' }} />
        </Stack.Protected>

        {/* Pitch demo: adaptive rebalance. Leads approve and split; managers run it and award. */}
        <Stack.Protected guard={role === 'lead'}>
          <Stack.Screen name="rebalance/approve" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="rebalance/split" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={role === 'manager'}>
          <Stack.Screen name="rebalance/index" options={{ headerShown: true, title: strings.rebalance.title }} />
          <Stack.Screen name="rebalance/award/[teamId]" options={{ presentation: 'modal' }} />
        </Stack.Protected>

        {/* Manager-only tools, reached from Profile. */}
        <Stack.Protected guard={role === 'manager'}>
          <Stack.Screen name="manage/groups/index" options={{ headerShown: true, title: strings.groups.title }} />
          <Stack.Screen name="manage/groups/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="manage/groups/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="manage/points/index" options={{ headerShown: true, title: strings.pointsAdmin.title }} />
          <Stack.Screen name="manage/points/[id]" options={{ presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
}
