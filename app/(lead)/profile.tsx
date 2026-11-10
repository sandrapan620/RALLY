import { Placeholder } from '@/components/Placeholder';
import { SignOutPreview } from '@/components/SignOutPreview';
import { strings } from '@/lib/strings';

export default function Screen() {
  return (
    <Placeholder title={strings.screens.profile} route="/(lead)/profile">
      <SignOutPreview />
    </Placeholder>
  );
}
