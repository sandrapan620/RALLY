import { DevScenarioSwitch } from '@/components/DevScenarioSwitch';
import { Placeholder } from '@/components/Placeholder';
import { SignOutPreview } from '@/components/SignOutPreview';
import { strings } from '@/lib/strings';

export default function Screen() {
  return (
    <Placeholder title={strings.screens.profile} route="/(volunteer)/profile">
      <SignOutPreview />
      {__DEV__ ? <DevScenarioSwitch /> : null}
    </Placeholder>
  );
}
