import { View } from 'react-native';

import { Button } from '@/components/ui';
import { setScenario, useScenario } from '@/lib/mock/scenario';
import { strings } from '@/lib/strings';

/** TEMPORARY (DS-03): flips the sample data to preview the "no shift today" Home or a failed incident send. */
export function DevScenarioSwitch() {
  const { noShiftToday, incidentSendFails } = useScenario();
  return (
    <View className="mt-3 gap-3">
      <Button
        label={noShiftToday ? strings.dev.withShiftToday : strings.dev.noShiftToday}
        onPress={() => setScenario({ noShiftToday: !noShiftToday })}
        variant="secondary"
        fullWidth
      />
      <Button
        label={incidentSendFails ? strings.dev.incidentSendWorks : strings.dev.incidentSendFails}
        onPress={() => setScenario({ incidentSendFails: !incidentSendFails })}
        variant="secondary"
        fullWidth
      />
    </View>
  );
}
