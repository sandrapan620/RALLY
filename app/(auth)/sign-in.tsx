import { Placeholder } from '@/components/Placeholder';
import { DevRoleSwitcher } from '@/components/DevRoleSwitcher';
import { strings } from '@/lib/strings';

export default function Screen() {
  return (
    <Placeholder title={strings.screens.signIn} route="/sign-in">
      <DevRoleSwitcher />
    </Placeholder>
  );
}
