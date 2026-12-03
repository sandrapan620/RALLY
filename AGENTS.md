# AGENTS.md — RALLY

Instructions for AI coding agents (Claude Code, Cursor, Codex, Copilot and others) working in this repo. Read this whole file before starting a task. The full product spec is `docs/PRD.md`; when this file and the PRD disagree, this file wins for the prototype, and you should flag the conflict to the person you're working with.

## What we're building

RALLY is a mobile app for LA28 event volunteers and the people who run them. Volunteers see their shifts and tasks, check in with a QR code, report incidents, chat, and earn points. Leads and managers create shifts and tasks, watch attendance, and triage incidents.

We are building a **prototype for user interviews**, not a production app:

- Working prototype on real phones: **November 24, 2026**
- Final app and pitch deck: **November 30, 2026**
- Team of four, each using AI agents. Small, reviewable changes beat big ones.

## Prototype scope

**Must work:** onboarding, schedule and shifts, QR check-in/out, tasks, shift replacement, incident report and triage, Slack-style chat, push notifications, points.

**Only if time allows:** offline cache and incident outbox, shift reminders, CSV shift import, .ics calendar export.

**Do not build** (even if it seems helpful): rotating QR codes, location checks at check-in, SMS anything, phone-number sign-in, badges or sponsor rewards, languages other than English, a web dashboard, a responder role, roster import other than the CSV task, leaderboards (undecided). If a task seems to need one of these, stop and ask.

## Tech stack

| Layer | Use | Don't use |
| --- | --- | --- |
| App | Expo + React Native + TypeScript, Expo Router | Next.js, bare React Native |
| Styling | NativeWind (Tailwind classes) with theme tokens from design | Inline hex colors, other UI kits |
| Server state | TanStack Query + supabase-js | Fetching in `useEffect` |
| Local UI state | Zustand (only when React state isn't enough) | Redux, Context for server data |
| Backend | Supabase: Postgres, Auth, Realtime, Storage, Edge Functions (Deno), pg_cron | A separate Node server |
| Auth | Supabase email one-time code (6 digits) | Passwords, magic links, phone/SMS |
| Push | `expo-notifications` + Expo Push API, sent only from Edge Functions | Calling push from the app |
| Device | `expo-camera` (QR), `expo-image-picker`, `expo-location` (incident submit only) | Background location |
| Builds | EAS Build (development + internal), EAS Update | |
| Errors | Sentry | |

Ask before adding any new dependency. Prefer Expo SDK packages.

## Commands

Update this section if the scripts change.

```bash
npm install                      # install
npx expo install <package>       # ALWAYS use this to add packages (picks SDK-compatible versions)
npx expo start                   # run the app (use a development build, not Expo Go, for push)
npx expo start --go --tunnel     # open in Expo Go on campus Wi-Fi (no Apple account needed)
npx expo start --clear           # after changing babel/metro/tailwind config
npm run lint                     # ESLint (expo lint)
npm run typecheck                # tsc --noEmit
npx expo-doctor                  # check packages and config after changing either
npx supabase start               # local Supabase (Docker)
npx supabase db reset            # rebuild local DB from migrations + seed
npx supabase migration new <name>   # new migration file
npx supabase gen types typescript --local > lib/database.types.ts   # after every schema change
npx supabase test db             # pgTAP tests in supabase/tests
npx supabase functions serve     # run Edge Functions locally
npx eas-cli@latest build --profile development --platform all
npx eas-cli@latest update --channel preview --message "<what changed>"   # needs expo-updates (not installed yet)
```

How each config file works: `docs/setup.md`.

## Expo specifics

- We're on **Expo SDK 58**. Expo ships breaking changes every SDK, so don't trust your memory of its APIs. Check the versioned docs at `https://docs.expo.dev/versions/v58.0.0/`, or the index at https://docs.expo.dev/llms.txt.
- `ios/` and `android/` are generated at build time (Continuous Native Generation). Never create or edit them. Configure native behavior in `app.config.ts` and config plugins.
- After adding a package with native code, everyone needs a new development build.
- Prefer Expo SDK modules over third-party libraries.

## Folder layout

```
app/                    Expo Router screens
  (auth)/               sign-in, verify-code, confirm-age, join-event, role-request
  (volunteer)/          tabs: index (Home), tasks, chat, points, profile
  (lead)/               tabs: index (Home), tasks, group, chat, profile
  (manager)/            tabs: index (Dashboard), shifts, incidents, chat, profile
  shift/[id].tsx  task/[id].tsx  incident/new.tsx  incident/[id].tsx
  chat/[conversationId].tsx  check-in.tsx
components/ui/          design-system components (Button, Card, SeverityChip...)
components/<feature>/   feature components (chat/, incidents/, shifts/...)
lib/supabase.ts         the one Supabase client
lib/database.types.ts   generated types — never edit by hand
lib/queries/            TanStack Query hooks, one file per feature
lib/strings.ts          every user-facing string
lib/theme.ts            design tokens
supabase/migrations/    SQL migrations — one per change, never edit a merged one
supabase/functions/     Edge Functions (check-in, send-push, import-shifts, calendar-feed...)
supabase/tests/         pgTAP tests (RLS and business rules)
supabase/seed.sql       interview seed scenario
docs/PRD.md             full product spec
```

## Roles and permissions

Role lives on `memberships` (per event), not on the user. Roles: `volunteer`, `lead`, `manager`, `admin`. Lead and manager requests stay `requested` until a manager approves. **The client must never be able to grant itself a role.**

| Role | Can see | Can change |
| --- | --- | --- |
| Volunteer (18+) | Own shifts, tasks, incident reports, points; their group channel, announcements, their DMs | Check in/out, complete own tasks, drop own shift, accept replacement, report incidents, send messages |
| Lead (one per group) | Everything a volunteer sees + their group's attendance, progress, shifts | Create/edit shifts and tasks **only where `group_id` is their group**; confirm replacements for their group; post in group channel |
| Manager (phone only) | Everything at their venue, incl. all incidents and incident photos | Groups, shifts, tasks, assignments, replacements, incident triage, announcements, point adjustments |
| Admin | — | Done in the Supabase dashboard for the prototype; no admin screens |

There is **no responder role**. Managers handle incidents themselves.

## Data model (summary — see PRD 5.1)

Every operational table has `org_id` and `event_id`.

- `organizations`, `events`, `venues`, `venue_codes` (qr_value, short_code)
- `profiles` (age_confirmed_at), `memberships` (role, status), `groups`, `group_members`
- `shifts` (group_id, created_by), `shift_assignments` (status: assigned / dropped / replaced / completed / no_show, `late`), `replacement_requests`, `replacement_offers`, `check_events`
- `tasks` (group_id, shift_id, priority, due_at), `task_assignments`
- `incidents` (reported_severity, confirmed_severity, status, acknowledged_by/at), `incident_updates`, `incident_media` (delete_after)
- `conversations` (kind: group_channel / announcements / direct), `conversation_members` (last_read_at), `messages`, `message_reports`, `user_blocks`
- `point_ledger` (append-only), `points_rules`, `notifications`, `push_tokens`, `audit_log`

No badges, rewards or responder tables.

## Business rules

- **Check-in:** the printed QR holds the venue's `qr_value`; the 6-digit `short_code` is the fallback. Valid only for the volunteer's own assigned shift at that venue, from **30 min before start until shift end**. Scanning twice returns the existing check-in. No location check.
- **Late / no-show:** pg_cron every 5 min. Not checked in **15 min after start → `late = true`**. Not checked in by shift end → `no_show`. **No point deduction, and never show lost points to volunteers.**
- **Auto check-out:** at shift end + 30 min, flagged for review.
- **Replacement:** volunteer taps "Can't make it" with a reason → manager or lead picks eligible volunteers (same group, no overlapping shift) and sends requests → first to accept is held → manager or lead confirms. Confirmation updates both assignments in one transaction.
- **Incidents:** status flow `submitted → under_review → in_progress → resolved`, enforced in the database. Volunteer severity is provisional; a manager confirms it. High/critical pushes every manager at the venue every 2 min until one acknowledges. Push the reporter on every status change. Medical/safety at high severity shows a **Call 911** prompt first.
- **Points:** awarded by database triggers from `points_rules` for shift completed, task completed, replacement accepted, incident confirmed valid. Balance = sum of `point_ledger`. Never UPDATE or DELETE ledger rows; correct with a new row. Manual adjustments need a reason.
- **Chat:** joining a group joins its channel; creating a group creates its channel. Only managers post in announcements. DMs only between people at the same event. Blocked users can't DM you. Reported messages are visible to managers. Push for DMs and announcements.
- **Shift overlap:** a volunteer can't be assigned to overlapping shifts.

## Privacy and security rules (non-negotiable)

- **Row-level security on every table.** No table ships without RLS and a pgTAP test proving a volunteer can't read what they shouldn't. CI fails if a table lacks RLS.
- **Never** put the Supabase service-role key in app code, `app.config.ts`, or anything bundled. It lives only in Edge Function secrets and CI.
- Incident photos (may show members of the public): private Storage bucket, short-lived signed URLs, visible only to managers and the reporter, deleted 30 days after the event. The report form reminds volunteers to avoid faces where possible. For the prototype this reminder is the photo buttons' accessibility hint, not visible text (design decision, Dec 2026).
- Location is captured **only** when an incident is submitted.
- Every lead/manager change to shifts, tasks, severity or points writes to `audit_log`.
- Never log message bodies, incident descriptions or emails to Sentry or the console.
- Don't commit `.env`. Keep `.env.example` up to date with placeholder names.

## Coding rules

**General**
- TypeScript strict. No `any` unless you explain why in a comment.
- Use generated types from `lib/database.types.ts`; regenerate after every migration.
- Keep changes scoped to the task. Don't refactor unrelated code.
- Small files; one component per file.

**App**
- Screens live in `app/`, logic in `lib/queries/` hooks; screens don't call `supabase` directly.
- Every data screen handles loading, empty and error states using the shared components.
- All user-facing text goes in `lib/strings.ts`. No hard-coded strings in JSX.
- Use theme tokens via NativeWind classes. **Red is only for incidents and severity.** Yellow/green for points and success.
- Accessibility: every touchable has `accessibilityLabel` and `accessibilityRole`; touch targets ≥ 48 px; body text ≥ 16 pt; don't carry meaning by color alone.
- Optimistic updates for task ticks, with rollback and a visible retry.
- **An incident report must never show as sent until the server confirms it.**
- Writes that may be retried (task completion, incident submit) send a client-generated `request_id` so the server can ignore duplicates.

**Database**
- One migration per change in `supabase/migrations/`. Never edit a migration that's merged; write a new one.
- Put business rules in the database (constraints, triggers, RPC functions) or Edge Functions, not in the app.
- RPC functions that change data are `security definer` only when needed, with an explicit role check inside and `search_path` set.
- Write the pgTAP test before the RLS policy. Test as each role: volunteer, lead, manager, and an outsider.
- Return stable error codes (e.g. `CHECKIN_TOO_EARLY`, `CHECKIN_WRONG_VENUE`, `NOT_YOUR_SHIFT`) that the app maps to strings.

**Edge Functions**
- Deno + TypeScript. Validate input; return JSON `{ ok, code, data }`.
- Verify the caller's JWT; never trust a role or user id sent in the body.

## Definition of done

A task is done when:

1. `npm run lint` and `npm run typecheck` pass.
2. Database changes: migration added, types regenerated, `npx supabase test db` passes, RLS tests cover the new tables.
3. It works on a **real phone** (iOS or Android) with the seed data — not just a simulator.
4. Loading, empty and error states exist for new screens.
5. No secrets, no stray `console.log`, no hard-coded strings.
6. The PR description says what changed, how you tested it, and the Notion task key (e.g. `BE-09`).

## How we work

- Tasks live in Notion with keys like `DS-03`, `BE-09`, `FE-05`. Each task page has a "Context for your coding agent" section — paste it into your session.
- Branch per task: `be-09-check-in-function`. Commit messages start with the key: `BE-09: add check-in edge function`.
- Open a PR for every change; another teammate reviews. **A human reviews every RLS policy and every migration.**
- If a task is ambiguous or conflicts with this file, stop and ask the person you're working with rather than guessing.
- When you learn something every agent should know (a gotcha, a new command), add it to this file in the same PR.

## Known gotchas

- Push notifications don't work in Expo Go on Android; use an EAS development build.
- Supabase's built-in email has low sending limits; sign-in codes go through the custom SMTP provider (Resend).
- Time zones: store `timestamptz`, compare in the database, display in the event's `timezone`. Test shifts that cross midnight.
- Realtime only sends changes for tables added to the `supabase_realtime` publication, and RLS still applies to what each user receives.
- NativeWind 4 needs Tailwind **3.4**. Don't upgrade to Tailwind 4.
- `babel-preset-expo` must be a direct dev dependency. Otherwise bundling fails with "Cannot find module 'babel-preset-expo'".
- The role groups `(volunteer)`, `(lead)` and `(manager)` reuse route names, so `/chat` exists in all three. `app/_layout.tsx` uses `Stack.Protected` so only one role group is reachable at a time. Keep it that way when wiring real auth.
- On a real phone, `127.0.0.1` means the phone itself. To reach local Supabase, set `EXPO_PUBLIC_SUPABASE_URL` to your computer's local network IP.
- `expo-dev-client` is installed, so plain `npx expo start` serves a QR code for a development build. Use `--go` to open the app in Expo Go instead.
- Campus Wi-Fi blocks the phone from reaching the laptop: the QR code opens Safari and never loads. Add `--tunnel`, or put the laptop on the phone's hotspot. "Gateway timeout" in Expo Go means the dev server isn't running or is still bundling; check Terminal, then reload.
- Env vars must start with `EXPO_PUBLIC_`. Supabase's Next.js guide uses `NEXT_PUBLIC_`, which Expo ignores. `@supabase/ssr` is for web apps only; don't add it.
- Design tokens live only in `lib/theme.ts`. `tailwind.config.js` imports them, so don't retype values. Follow the rules in `docs/design-system.md`. In particular, coral is brand-only and never a status color, because it looks red.
- React Native can't set variable-font axes. The "cursive" Geologica headline font is a static file, `assets/fonts/GeologicaCursive-SemiBold.ttf`, loaded through `useRallyFonts()` in `lib/fonts.ts`. Use `font-display` or `AppText`. Don't use `fontVariationSettings`.
