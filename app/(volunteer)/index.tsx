import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Placeholder } from '@/components/Placeholder';
import { Button, Card } from '@/components/ui';
import { strings } from '@/lib/strings';

export default function Screen() {
  const router = useRouter();

  return (
    <Placeholder title={strings.screens.home} route="/(volunteer)">
      <Card>
        <View className="gap-3">
          <Button
            label={strings.preview.homeCheckIn.label}
            onPress={() => router.push('/check-in')}
            accessibilityHint={strings.preview.homeCheckIn.hint}
            fullWidth
          />
        </View>
      </Card>
    </Placeholder>
  );
}
