# RALLY design system: "Field"

Chosen 2026-11-05 from three options built from the Figma "Design Inspo" board
(file `iRIpsKpFVp2YBPQW8nH9Jv`, node `7:73`). Field uses the board's
"Option 2" palette: coral, sage and peach.

- **Tokens:** `lib/theme.ts` is the single source of truth.
- **NativeWind:** `tailwind.config.js` imports `tailwindTheme` from that file. Never put hex values or sizes in the config or in JSX.
- **Components:** `components/ui/`, imported from `@/components/ui`.
- **Fonts:** `lib/fonts.ts` provides `useRallyFonts()`. Call it once in `app/_layout.tsx`.

## Rules

1. **Red is only for incidents and severity.** Use `danger`, `severity-*`, and `Button variant="danger"` only for incidents.
2. **Coral is brand only.** It's for the mascot and the selected day in `DayStrip`. Coral looks red, so it is **never** a status color.
3. **Points use yellow (`points`). Success uses green (`success`).** Never show lost points.
4. **Never use color alone.** Every status has a symbol or a word: `SeverityChip` shows ○ ◐ ▲ ◆ plus a label, and `Chip` takes a `glyph`.
5. **Contrast pairings:**

   | Background | Text | Ratio |
   | --- | --- | --- |
   | `primary` #4E6E33 | `onPrimary` white | 5.8:1 |
   | `accent` #7A9C58 | `onAccent` ink | ~4.9:1. White on sage is only 3.1:1, so don't use it. |
   | `peach`, `coral`, `points` | `ink` | |
   | `inverse` | `onInverse` | |

6. **Touch targets are at least 48 px** (`min-h-touch`). Large buttons are 52 px (`min-h-button-lg`).
7. **Body text is at least 16 pt.** `caption` (13 pt) is for metadata only, never instructions.
8. **One `PriorityBanner` per screen.** It's the high-contrast floating block for the most urgent item.
9. **Emoji icons for notifications**, so new info is quick to recognize.

## Type

| Variant | Font | Size/line | Tracking |
| --- | --- | --- | --- |
| display | Geologica Cursive SemiBold | 40/44 | −1 px |
| title1 | Geologica Cursive SemiBold | 28/34 | −0.56 px |
| title2 | Geologica Cursive SemiBold | 22/28 | −0.26 px |
| headline | Readex Pro SemiBold | 18/24 | −0.09 px |
| body | Readex Pro Regular | 16/24 | 0 |
| bodyStrong | Readex Pro SemiBold | 16/24 | 0 |
| label | Readex Pro Medium | 15/20 | +0.08 px |
| caption | Readex Pro Regular | 13/18 | +0.13 px |
| button | Readex Pro SemiBold | 17/22 | −0.08 px |

Use `<AppText variant="title1">`, or the classes `font-display text-title1`.
Pass `numeric` for times, counts and points so the digits are tabular.

**Why there's a custom font file:** React Native can't set variable-font axes
(`fontVariationSettings`). The playful headline style is Geologica with its
`CRSV` (cursive) axis set to 1. So `assets/fonts/GeologicaCursive-SemiBold.ttf`
is a static instance of the Google Fonts variable font, with CRSV=1, SHRP=0,
slnt=0 and wght=650, built with fontTools. The font is OFL licensed (see
`assets/fonts/Geologica-OFL.txt`), has no reserved font name, and is renamed
"Geologica Cursive".

To rebuild the file or make another weight:

```bash
# Geologica[CRSV,SHRP,slnt,wght].ttf from github.com/google/fonts/tree/main/ofl/geologica
python3 -c "from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as i; \
f=i(TTFont('Geologica[CRSV,SHRP,slnt,wght].ttf'), {'CRSV':1,'SHRP':0,'slnt':0,'wght':650}); f.save('out.ttf')"
```

After rebuilding, rename the font in its `name` table, as the original build did.

## Spacing, radius, shadow and motion

- **Spacing:** 4-pt grid, so `p-1` = 4, `p-4` = 16, `p-6` = 24.
- **Radius:** `rounded-chip` 8, `rounded-input` 14, `rounded-tile` 18, `rounded-card` 28, `rounded-sheet` 28, `rounded-pill`.
- **Shadow:** `shadow.card` (warm and soft) and `shadow.float`. These use RN `boxShadow`, which needs the New Architecture.
- **Motion:** springs are defined by damping ratio and response.
  - Default: `motion.spring` (1.0 / 0.35 s), with no overshoot.
  - After a gesture with momentum only: `motion.springMomentum` (0.8 / 0.35 s).
  - Convert to `Animated.spring` config with `toAnimatedSpring()`.
  - Press feedback is built in: `PressableScale` scales to 0.97 on press-in over 100 ms.
  - When Reduce Motion is on, scales and slides are skipped (`useReducedMotion`).

## Components (`components/ui`)

| Component | Use |
| --- | --- |
| `AppText` | All text. Props: `variant`, `tone`, `numeric`. |
| `Button` | Variants: `primary`, `accent`, `secondary`, `ghost`, `danger` (incidents only). Sizes: `lg` 52 / `md` 48. Also takes `loading`. |
| `IconButton` | 48 × 48 round button. `accessibilityLabel` is required. |
| `PressableScale` | Base touchable with press feedback. Build new touchables on it. |
| `Card` | Tones: `default` (white with shadow), `highlight` (the current shift), `muted`. |
| `FolderCard` | Large folder-style tile for a headline number. Use them in pairs. |
| `Chip` | Read-only status: `neutral`, `next`, `success`, `points`, `warn`. Takes a `glyph`. |
| `SeverityChip` | Incident severity. `provisional` adds a dashed border until a manager confirms. |
| `TextField` | Labeled input with `help` text and an inline `error`. |
| `CodeInput` | 6-digit email code. Supports iOS/Android code autofill and paste. |
| `DayStrip` | Week strip at the top of the schedule. |
| `PriorityBanner` | High-contrast block for the single most urgent item. |
| `NotificationRow` | Notification with an emoji icon, text, time and an unread dot. |
| `LoadingState` / `EmptyState` / `ErrorState` | Shared states that every data screen needs. |

## Not done yet

- **Gradient background** (`backgroundGradient`) needs `expo-linear-gradient`. It isn't approved yet, so screens use the solid `bg-bg`.
- **Mascot (blob)** needs `react-native-svg` or a PNG asset, plus final art.
- **Floating tab bar and bottom sheet** are waiting on the Expo Router setup.
- **Dark mode** is not designed yet.
