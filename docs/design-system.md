# RALLY design system: "Field"

Chosen 2026-11-05 from three options built from the Figma "Design Inspo" board
(file `iRIpsKpFVp2YBPQW8nH9Jv`, node `7:73`). Field uses the board's
"Option 2" palette: coral, sage and peach.

- **Tokens:** `lib/theme.ts` is the single source of truth.
- **NativeWind:** `tailwind.config.js` imports `tailwindTheme` from that file. Never put hex values or sizes in the config or in JSX.
- **Components:** `components/ui/`, imported from `@/components/ui`.
- **Fonts:** `lib/fonts.ts` provides `useRallyFonts()`. Call it once in `app/_layout.tsx`.

## Rules

These put PRD section 4.4 (design principles) into practice: glanceable in sunlight and crowds, urgency has its own color, celebrate rather than nag, English first, and accessible to **WCAG 2.2 AA**.

1. **Red is only for incidents and severity.** Use `danger`, `severity-*`, and `Button variant="danger"` only for incidents.
2. **Coral is brand only.** It's for the mascot. The selected calendar day uses `peach` with an `ink` number. Coral looks red, so it is **never** a status color.
3. **Points use yellow (`points`). Success uses green (`success`).**
   **Celebrate, don't nag:** show progress and points earned. Never show lost points, and never show no-shows to volunteers.
4. **Never use color alone.** Every status has a symbol or a word: `SeverityChip` shows ○ ◐ ▲ ◆ plus a label, and `Chip` takes a `glyph`.
5. **Contrast pairings:**

   | Background | Text | Ratio |
   | --- | --- | --- |
   | `primary` #4E6E33 | `onPrimary` white | 5.8:1 |
   | `accent` #7A9C58 | `onAccent` ink | ~4.9:1. White on sage is only 3.1:1, so don't use it. |
   | `peach`, `coral`, `points` | `ink` | |
   | `inverse` | `onInverse` | |
   | `bg` cream | `ink2` #6A5F57 (secondary text) | 5.9:1 |
   | `bg` cream | `ink3` #A0948A | **2.8:1, fails AA.** Disabled controls only, which WCAG exempts. Never use it for times, labels or placeholders. |
   | `coral` | white | 2.7:1, fails. Put `ink` on coral instead. |

   Every text pair must reach 4.5:1, or 3:1 for text 24 pt and larger and for icons and borders.

6. **Touch targets are at least 48 px** (`min-h-touch`). Large buttons are 52 px (`min-h-button-lg`).
7. **Body text is at least 16 pt.** `caption` (13 pt) is for metadata only, never instructions.
8. **The primary action sits at the bottom, within thumb reach.** Use `BottomActionBar`, pinned below the scrolling content, with one `primary` Button. If there's a secondary action, put a `ghost` Button under it.
9. **Every control has a screen-reader label and role.** All text comes from `lib/strings.ts` (English only for now).
10. **One `PriorityBanner` per screen.** It's the high-contrast floating block for the most urgent item.
11. **Emoji icons for notifications**, so new info is quick to recognize.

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
| `ScreenBackground` | The blush → cream → sage gradient behind every screen. |
| `BottomActionBar` | Pins a screen's primary action at the bottom, above the home indicator. |
| `Button` | Variants: `primary`, `accent`, `secondary`, `ghost`, `danger` (incidents only). Sizes: `lg` 52 / `md` 48. Also takes `loading`. |
| `IconButton` | 48 × 48 round button. `accessibilityLabel` is required. |
| `PressableScale` | Base touchable with press feedback. Build new touchables on it. |
| `Card` | Tones: `default` (white with shadow), `highlight` (the current shift), `muted`. |
| `FolderCard` | Large folder-style tile for a headline number. Use them in pairs. Tones: `primary`, `peach`, `sage`, `points` (yellow, for points only). |
| `ChoiceRow` | One option in a single-choice list (role request, drop reason). Selected shows a border, a tint and a ✓. Wrap the list in `accessibilityRole="radiogroup"`. |
| `Chip` | Read-only status: `neutral`, `next`, `success`, `points`, `warn`. Takes a `glyph`. |
| `SeverityChip` | Incident severity. `provisional` adds a dashed border until a manager confirms. |
| `TextField` | Labeled input with `help` text and an inline `error`. |
| `CodeInput` | 6-digit email code. Supports iOS/Android code autofill and paste. |
| `DayStrip` | Week strip at the top of the schedule. |
| `PriorityBanner` | High-contrast block for the single most urgent item. |
| `NotificationRow` | Notification with an emoji icon, text, time and an unread dot. |
| `LoadingState` / `EmptyState` / `ErrorState` | Shared states that every data screen needs. |

## Layouts (`components/layout`)

| Layout | Use |
| --- | --- |
| `StepScreen` | Single-task screens (onboarding steps, the "Can't make it" sheet): back or close, a title, at most one line, content, and the primary action pinned at the bottom above the keyboard. |

**Copy:** keep it short. One title, at most one helper line, one primary action per screen.

## Not done yet

- **Mascot (blob)** needs `react-native-svg` or a PNG asset, plus final art.
- **Floating tab bar with icons, and the bottom sheet:** these come with the real Home screens. The tab bar already uses theme colors (`lib/tabBar.ts`).
- **Red "Report incident" button on every volunteer and lead screen** (PRD 4.1): this belongs to the incident task.
- **Dark mode** is not designed yet.
