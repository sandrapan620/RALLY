import { Placeholder } from '@/components/Placeholder';
import { strings } from '@/lib/strings';

export default function Screen() {
  return <Placeholder title={strings.screens.incidents} route="/(manager)/incidents" />;
}
