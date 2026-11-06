import { Redirect } from 'expo-router';

/** "/" while signed out goes to sign-in. */
export default function AuthIndex() {
  return <Redirect href="/sign-in" />;
}
