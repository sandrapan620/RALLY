import { Redirect } from 'expo-router';

/** "/" while signed out opens onboarding. */
export default function AuthIndex() {
  return <Redirect href="/welcome" />;
}
