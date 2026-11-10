import { Link, Stack } from 'expo-router';
import { Text } from 'react-native';

import { Placeholder } from '@/components/Placeholder';
import { strings } from '@/lib/strings';

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Placeholder title={strings.screens.notFound} route="+not-found">
        <Link href="/" accessibilityRole="link" accessibilityLabel={strings.a11y.goHome}>
          <Text className="text-base font-semibold text-black underline">{strings.a11y.goHome}</Text>
        </Link>
      </Placeholder>
    </>
  );
}
