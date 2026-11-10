import {
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
} from '@expo-google-fonts/readex-pro';
import { Geologica_400Regular, Geologica_600SemiBold } from '@expo-google-fonts/geologica';
import { useFonts } from 'expo-font';

import { fonts } from './theme';

/**
 * Loads every font the design system uses. Call once in the root layout and
 * keep the splash screen up until it returns `[true, null]`.
 *
 * Keys must match `fonts` in lib/theme.ts.
 * Upright Geologica is loaded as a fallback (and for anywhere the cursive
 * headline style would be too playful, e.g. dense manager tables).
 */
export function useRallyFonts(): [boolean, Error | null] {
  return useFonts({
    [fonts.display]: require('../assets/fonts/GeologicaCursive-SemiBold.ttf'),
    ReadexPro_400Regular,
    ReadexPro_500Medium,
    ReadexPro_600SemiBold,
    Geologica_400Regular,
    Geologica_600SemiBold,
  });
}
