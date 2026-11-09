# App setup (FE-01)

How the RALLY app is set up and what each config file does. Read this before
changing any of these files.

## Quick start

```bash
npm install
cp .env.example .env              # then fill in the Supabase URL and publishable key
npx expo start --go --tunnel      # then scan the QR code with the iPhone Camera
```

### Testing on your phone today: Expo Go

This works like a local dev server: your laptop builds the app and the Expo Go
app on your phone downloads it. Keep Terminal running while you test. Saved
changes show up on the phone in a second or two.

1. Install **Expo Go** from the App Store or Play Store. You don't need an account
   or an Apple Developer account.
2. Run `npx expo start --go --tunnel`. You need `--go` because without it the QR
   code targets a development build. `--tunnel` gets around campus Wi-Fi, which
   blocks your phone from reaching your laptop. The `› Metro:` line should end
   in `.on.expo.app`.
3. Scan the QR code with the Camera and tap "Open in Expo Go", or type the
   `exp://…` address under **Enter URL manually**. The first load can take a minute.

**Troubleshooting:**
- **The QR code opens Safari, which never loads:** you're not using the tunnel.
- **"Gateway timeout":** the server isn't running, or it's still bundling. Check
  Terminal for `iOS Bundled`, then tap Reload.
- **The project is greyed out under "Projects":** that's normal, since nothing
  is published yet. Use the address from Terminal instead.

### Later: development build

Push notifications need a development build, as does any native package Expo
Go doesn't include. Building for a real iPhone needs a paid Apple Developer
account; Android builds are free. Sign in to Expo first, then build:

```bash
npx eas-cli@latest login          # once per computer
npx eas-cli@latest init           # once per project (links it to the eng-170-rally Expo account)
npx eas-cli@latest build --profile development --platform ios      # or android
```

Install the build on your phone from the link EAS gives you, then run
`npx expo start` and open the app.

Before saying a task is done, run `npm run lint` and `npm run typecheck`.
Also run `npx expo-doctor` after changing packages or config.

**Adding packages:** always use `npx expo install <pkg>`, not `npm install`.
It picks the version that matches our Expo SDK (58).

## Versions

| What | Version | Notes |
| --- | --- | --- |
| Expo SDK | 58 | React Native 0.88, React 19.3 |
| Expo Router | 58 | File-based navigation in `app/` |
| NativeWind | 4.2.7 | Must stay on **Tailwind 3.4**. NativeWind 4 doesn't support Tailwind 4. |
| TypeScript | 6.0 | strict mode |

## Config files, one by one

### `package.json`
- **What it is:** the list of packages and scripts.
- **Settings we changed:**
  - `"main": "expo-router/entry"` makes Expo Router start the app, so there's no `App.tsx`.
  - Scripts: `start`, `android`, `ios`, `lint` (runs `expo lint`) and `typecheck` (runs `tsc --noEmit`).

### `app.config.ts`
- **What it is:** the app's identity and native settings: name, icon, bundle ID, splash screen, plugins.
- **Why TypeScript:** it's `.ts` instead of `app.json` so it's type-checked and can hold comments.
- **Never put secrets here.** Everything in it ships inside the app.
- **Key settings:**
  - `owner: 'eng-170-rally'`: builds belong to the team's Expo account, not one person's.
  - `scheme: 'rally'`: the deep-link prefix (`rally://...`).
  - `ios.bundleIdentifier` and `android.package` (`com.eng170rally.rally`): the app's unique ID in the stores. Changing it later counts as a different app.
  - `platforms: ['ios', 'android']`: we're not building a web app.
  - `plugins`: these change native project settings at build time. `expo-router` sets up deep links, `expo-splash-screen` uses our splash image and the cream background, `expo-font` handles fonts, and `expo-status-bar` handles the status bar.
  - `experiments.typedRoutes`: TypeScript catches links to screens that don't exist.
- **Generated folders:** `ios/` and `android/` are created from this file during builds. Don't create or edit them; they're gitignored.

### `eas.json`
- **What it is:** settings for EAS Build, Expo's cloud build service.
- **Profiles:**

  | Profile | What it builds | Used for |
  | --- | --- | --- |
  | `development` | An app with the dev menu (`developmentClient: true`), shared by link (`distribution: internal`) | Daily work. It loads JavaScript from `npx expo start` on your computer. |
  | `preview` | The real app, shared by link | User interviews and teammates' phones |
  | `production` | A store build. `autoIncrement` bumps the build number every time. | Not needed for the prototype |

- **`appVersionSource: remote`:** EAS keeps track of build numbers, so nobody has to bump them by hand.

### `babel.config.js`
- **What it is:** Babel converts our TypeScript and JSX into JavaScript the phone runs.
- **What's set:**
  - The preset `babel-preset-expo` is installed as its own dev dependency. Without it, bundling fails with `Cannot find module 'babel-preset-expo'`.
  - `jsxImportSource: 'nativewind'` and `nativewind/babel` are what let components accept `className="..."`.

### `metro.config.js`
- **What it is:** Metro bundles the app and serves it to your phone during development.
- **What's set:** `withNativeWind` reads `global.css` and `tailwind.config.js` and compiles the Tailwind classes into React Native styles.
- **When you change it:** after any change here, or in `tailwind.config.js` or `babel.config.js`, restart with `npx expo start --clear`.

### `global.css`
- **What it is:** the three Tailwind directives. Nothing else goes here.
- **Where it's used:** imported once, at the top of `app/_layout.tsx`.

### `tailwind.config.js`
- **What it is:** the Tailwind theme that NativeWind uses.
- **Settings:**
  - `content` lists the folders Tailwind scans for class names: `app/` and `components/`. A class used outside these folders won't work.
  - `presets: [nativewind/preset]` is required by NativeWind.
- **Coming with DS-02:** DS-02 replaces this file so the theme comes from `lib/theme.ts`. Don't add colors or sizes here.

### `nativewind-env.d.ts`
- **What it is:** tells TypeScript that `className` is valid on React Native components, and that importing a `.css` file is allowed. TypeScript 6 errors on `import '../global.css'` without that second part.
- **Don't rename it** to `nativewind.d.ts` or `app.d.ts`. Those names collide with a package or folder name and break type checking.

### `tsconfig.json`
- **What it is:** TypeScript settings. It extends Expo's base config with `strict: true`.
- **Key settings:**
  - `paths: { "@/*": ["./*"] }` lets you write `import { strings } from '@/lib/strings'` from any file. Expo reads this alias automatically.
  - `include` adds `.expo/types`, the generated typed-route types, which appear after the first `npx expo start`.
  - `supabase/functions` is excluded because Edge Functions run in Deno, which has its own settings.

### `eslint.config.js`
- **What it is:** ESLint with Expo's recommended rules (`eslint-config-expo`).
- **How it was made:** generated by `npx expo lint`. Run lint with `npm run lint`.

### `.env.example` and `.env`
- **What they are:** `.env.example` lists the variable names with blank values and is committed. `.env` holds your real values and is gitignored.
- **`EXPO_PUBLIC_` values are bundled into the app**, so only public values go here: the Supabase URL and the publishable (anon) key.
- **The service-role key never goes here.**
- **Testing on a phone against local Supabase:** use your computer's local network IP, not `127.0.0.1`.

### `.claude/settings.json`
- **What it is:** turns on the Expo plugin for Claude Code for everyone on the team. The plugin gives agents up-to-date Expo docs and skills.

### `.gitignore`
- **What it does:** keeps `node_modules/`, `.expo/`, the generated `ios/` and `android/` folders, signing keys and `.env` out of git.

## App code added in FE-01

| File | Purpose |
| --- | --- |
| `app/_layout.tsx` | Root layout. Imports `global.css`, provides TanStack Query, and controls which route groups are reachable with `Stack.Protected`. |
| `app/(auth)/…` | Sign-in flow screens. `index` redirects to `/sign-in`. |
| `app/(volunteer)/…`, `app/(lead)/…`, `app/(manager)/…` | Each role's tab bar and tabs. |
| `app/shift/[id]`, `task/[id]`, `incident/new`, `incident/[id]`, `chat/[conversationId]`, `check-in` | Detail screens shared by all roles. |
| `app/+not-found.tsx` | Fallback for unknown links. |
| `lib/supabase.ts` | The one Supabase client. It keeps the user signed in with AsyncStorage and refreshes the session only while the app is open. Screens never import it directly; use `lib/queries/`. |
| `lib/queryClient.ts` | TanStack Query defaults: 2 retries for reads, none for writes. Retried writes need a `request_id`. |
| `lib/strings.ts` | All user-facing text. |
| `lib/devRole.ts`, `components/DevRoleSwitcher.tsx`, `components/SignOutPreview.tsx` | **Temporary.** A "preview a role" switch so you can click through the placeholders before sign-in exists. It grants no permissions; RLS does that. The auth task deletes these. |
| `components/Placeholder.tsx` | Temporary stand-in screen. Each screen's own task replaces it. |

### Why only one role's tabs exist at a time

The three role folders reuse the same screen names (`index`, `chat`, `profile`, …).
Folders in parentheses don't appear in URLs, so `/chat` exists three times.
`Stack.Protected` enables only the current role's folder, so each URL points
to exactly one screen. When real auth lands, the guards switch from the
preview role to the user's membership role.
