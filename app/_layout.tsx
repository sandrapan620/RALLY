import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { usePreviewRole } from '@/lib/devRole';
import { queryClient } from '@/lib/queryClient';

/**
 * Root layout: providers + which route groups are reachable.
 * Only one role group is enabled at a time, so shared routes like
 * /(volunteer)/chat and /(manager)/chat never compete for the same URL.
 */
export default function RootLayout() {
  const role = usePreviewRole();
  const signedIn = role !== null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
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
          <Stack.Screen name="task/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="incident/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="incident/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="chat/[conversationId]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="check-in" options={{ presentation: 'fullScreenModal' }} />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
}
