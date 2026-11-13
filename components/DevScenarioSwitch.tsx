import { View } from 'react-native';

import { Button } from '@/components/ui';
import { setScenario, useScenario } from '@/lib/mock/scenario';
import { strings } from '@/lib/strings';

/** TEMPORARY (DS-03): flips the sample data to preview the "no shift today" Home. */
export function DevScenarioSwitch() {
  const { noShiftToday } = useScenario();
  return (
    <View className="mt-3">
      <Button
        label={noShiftToday ? strings.dev.withShiftToday : strings.dev.noShiftToday}
        onPress={() => setScenario({ noShiftToday: !noShiftToday })}
        variant="secondary"
        fullWidth
      />
    </View>
  );
}
