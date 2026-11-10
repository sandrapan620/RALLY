# RALLY — Product Requirements Document

Nov 3, 2026 · Sandra

> Converted from "RALLY — Product Requirements Document (FINAL).pdf" so people and
> coding agents can read it and review changes in PRs. The section numbers are the
> same as the PDF's. Two diagrams aren't reproduced: the state flows in 5.5 and the
> architecture diagram in 6. Where this file and `AGENTS.md` disagree, `AGENTS.md`
> wins for the prototype.

## 1. Overview

RALLY v1 is a mobile app that gives LA28 volunteers one place to see their shift, get instructions, report incidents and earn rewards, and gives event managers one place to staff, monitor and respond. It ships as two role-based experiences in a single app: the Volunteer app (steps V1–V10) and the Manager app (steps M1–M10).

**Problem.** Event volunteers today get schedules, task instructions, replacement requests and emergency procedures through scattered channels. Managers can't see live attendance or task progress, incident reports arrive late or unstructured, and there is little incentive for volunteers to report in real time.

**Long-term vision.** A gamified event-operations platform where people earn points and rewards for completing assigned tasks, taking on unexpected tasks, reporting blockers and contributing useful feedback. Rewards include vouchers and discounts at local businesses, tying the event to its surrounding community. The platform should later adapt to UCLA facilities, stadiums, music venues, marathons, transportation departments and community events, where some end users will be paid employees (for example, rideshare pickup zones at an airport).

**What this means for v1 architecture.** Even though v1 targets LA28 volunteers, the data model treats "Organization → Event → Venue → Shift" as generic and roles as configurable, so a non-volunteer, non-Olympics deployment is a configuration change rather than a rewrite.

### In scope for v1

- Onboarding, role assignment and volunteer groups
- Shifts, schedules, reminders and the shift-replacement flow
- QR check-in and check-out at the venue
- Task creation, prioritization, assignment and progress tracking
- Incident reporting with severity triage and status updates
- Announcements and messaging between managers, leads and volunteers
- Points, badges, reward progress and sponsor rewards

### Out of scope for v1

- Redemption at local businesses through a merchant-facing portal (v2)
- Multi-organization white-labelling and employee/payroll features (v3)
- Integration with official LA28 credentialing or emergency-services dispatch (needs partner agreements)

### Prototype plan (November 2026)

The first build is a working prototype for user interviews, not a live event. Where the rest of this PRD describes the full LA28 product, this section decides what the prototype includes, and the sections below have been updated to match.

| Milestone | Date | What it means |
| --- | --- | --- |
| Working prototype | November 24, 2026 | Every core journey works end to end on real phones with seeded test data, ready for user interviews |
| Final app and pitch deck | November 30, 2026 | Fixes from interviews applied; the deck presents the product, interview findings and roadmap |

**Team.** Four people building with AI coding agents (Claude Code and others): two on backend and data, one on product design, one on product and frontend.

| Topic | Decision |
| --- | --- |
| Testing | User interviews at one simulated venue with seeded data; no live event |
| Shifts | RALLY creates shifts. The manual shift maker and editor (managers and leads, in the app) is the main path. CSV import and .ics calendar export come after, if time allows (section 5.2) |
| Roles | Volunteer, lead and manager. No separate responder role: managers handle incidents themselves. Admin setup happens in the Supabase dashboard |
| Leads | Create and edit tasks and shifts for their own group, see group attendance and task progress, post to their group channel, flag issues to managers |
| Managers | Phones only; no laptop or web dashboard |
| Sign-in | Email one-time code (a 6-digit code sent by email). No phone or SMS sign-in |
| Age | Volunteers must be 18 or older, confirmed at sign-up |
| Language | English only, with every string kept in one file so languages can be added later |
| Check-in | Printed QR code per venue plus a 6-digit fallback code. Check-in opens 30 min before shift start; late after 15 min; no-show at shift end. No location check |
| No-shows | Recorded for managers; no point deduction |
| Rewards | Points only (balance and history). No badges, reward targets or sponsor rewards |
| Incident photos | Allowed, including members of the public. Visible only to managers and the reporter, deleted 30 days after the event; the form reminds volunteers to photograph only what's needed and avoid faces where possible. Interviews use staged scenes |
| Chat | Slack-style. Each volunteer group is a channel its members join automatically, plus an announcements channel only managers post in. Anyone at the same event can direct-message anyone. Report and block on every message |
| Distribution | EAS internal distribution builds, EAS Update for fixes between interviews, TestFlight for outside iPhone testers |

**Must work by November 24:** onboarding, schedule and shifts, QR check-in and check-out, tasks, shift replacement, incident report and triage, chat, push notifications, points.

**Only if time allows:** offline caching and queued writes, shift reminders, CSV shift import, .ics calendar export.

**Not in the prototype:** rotating QR codes, location checks at check-in, SMS, badges and sponsor rewards, other languages, a manager web dashboard, load and availability testing.

## 2. Users and roles

One app, one login, four roles; what a person sees is decided by their role on a given event, not by which app they downloaded. This follows Chelsea's note to specify lead, volunteer or manager during onboarding.

| Role | Who | Sees | Can do |
| --- | --- | --- | --- |
| Volunteer | General event volunteer (18+) | Home, own shifts and tasks, own incident reports, own points, group channel, announcements, direct messages | Check in/out, complete tasks, drop a shift, accept a replacement, report incidents, chat |
| Volunteer lead | One volunteer per group, approved by a manager | Everything a volunteer sees, plus their group's attendance, task progress and shifts | Create and edit tasks and shifts for their group, post to the group channel, flag issues to managers |
| Manager | Event staff running the venue, on a phone | Manager Dashboard for their venue | Create groups and shifts, assign people, confirm replacements, triage and resolve incidents, post announcements, adjust points |
| Admin | Our team, as platform operators | All events | Create events, venues and manager accounts; done in the Supabase dashboard for the prototype |

**Role assignment.** A person can hold different roles on different events (lead at one venue, volunteer at another), so role lives on the membership, not on the user. Volunteers self-select during onboarding only as a request: leads and managers must be confirmed by a manager or admin, otherwise anyone could grant themselves the manager view.

**Future role: worker.** For employee deployments (e.g. airport rideshare zones), a "worker" role reuses the volunteer experience with rewards optionally turned off.

## 3. Core journeys

The volunteer and manager flows are two halves of the same loop: almost every volunteer step is triggered or closed by a manager step. The table pairs them so each feature has an owner on both sides.

| Stage | Volunteer step | Manager step | System event that connects them |
| --- | --- | --- | --- |
| Organize | V1 Download, sign up, join group | M1 Create groups, assign a lead | Invite code or link creates a group membership and joins the group's chat channel |
| Plan | V2 View schedule, tasks, points | M2 Create shifts and tasks · M3 Prioritize · M4 Assign (leads can do this for their group) | Assignment puts the shift and its tasks on the volunteer's schedule |
| Prepare | V3 Shift reminder | — | Push 24 h and 2 h before the shift (if time allows) |
| Cover gaps | V3 Receive replacement request · V4 Accept | M6 Send replacement requests · confirm | Volunteer taps "Can't make it" → manager or lead sends requests to chosen volunteers → first to accept is confirmed |
| Show up | V5 Scan QR to check in | M5 Monitor attendance | Check-in opens 30 min before start; not checked in 15 min after start = late; by shift end = no-show (recorded, no deduction) |
| Work | V6 Receive instructions, complete tasks, chat | M7 Track progress, find groups behind schedule | Task status changes roll up to group and venue progress |
| Respond | V7 Discover incident · V8 Submit report | M8 Review and confirm severity | Report enters the queue at volunteer-set severity; high/critical pushes every manager at the venue |
| Resolve | V9 Receive status updates | M9 Send instructions, update status, resolve | Each status change notifies the reporter |
| Finish | V10 Check out, see points | M10 Review attendance and tasks, adjust points | Check-out closes the shift and awards points |

The replacement and incident loops are the two places where control passes back and forth between roles; both are drawn in the diagram at the end of section 5.

## 4. Part A — Frontend and design requirements

### 4.1 Navigation

The app opens to a role-specific home with a 5-tab bottom bar. Leads swap the Points tab for a Group tab, with their points shown on Home. A role switcher appears in Profile only for people who hold more than one role.

| Role | Tab 1 | Tab 2 | Tab 3 | Tab 4 | Tab 5 | Always visible |
| --- | --- | --- | --- | --- | --- | --- |
| Volunteer | Home (today's shift, alerts, points) | Tasks | Chat | Points | Profile | Red "Report incident" button on every screen |
| Lead | Home | Tasks | Group (attendance, progress, shifts) | Chat | Profile | Report button; points shown on Home |
| Manager | Dashboard (attendance, progress, open incidents) | Shifts & tasks | Incidents | Chat | Profile | Incident badge count on the Incidents tab |

**Chat works like Slack.** The Chat tab lists channels first (the person's group channel, plus an event-wide announcements channel only managers post in), then direct messages, each with an unread count. Joining a group automatically joins its channel. Anyone can start a direct message with anyone at the same event, and every message has report and block options.

### 4.2 Volunteer screens

| Module | Screens | Key requirements |
| --- | --- | --- |
| Onboarding (V1) | Welcome, email entry, 6-digit email code, 18+ confirmation, join event (code / QR / link), role request, group confirmation, notification permission | Under 2 minutes end to end; join by code works without typing a URL |
| Schedule (V2–V4) | My shifts, shift details, "Can't make it", replacement request, accept/decline | Shift card shows date, time, venue, role; a replacement request shows the exact shift before accepting |
| Check in / out (V5, V10) | QR scanner, 6-digit code fallback, confirmation, check-out, shift summary | Plain messages for too early, wrong venue or not your shift; scanning twice is harmless |
| Tasks (V6) | Today's tasks, task detail with instructions, completion | Tick to complete with instant feedback; a failed save shows a retry |
| Chat (V6) | Channel list, group channel, announcements channel, direct messages, new message (search people at the event), report and block | Messages appear live; unread badges; push for direct messages and announcements |
| Emergency report (V7–V9) | Report form (type, severity, description, photo, location), Call 911 prompt, status timeline | Submittable in 3 taps; photo optional, with a reminder to avoid faces; never shows as sent until the server confirms; timeline Submitted → Under review → In progress → Resolved |
| Points (V2, V10) | Points balance, history, shift-complete screen | History explains every point earned |

### 4.3 Manager screens

| Module | Screens | Key requirements |
| --- | --- | --- |
| Groups (M1) | Group list, create group, members, assign lead, invite link and code | Creating a group also creates its chat channel |
| Shifts & tasks (M2–M4) | Create and edit shifts, create task, assign to person or group, set priority | Flag a volunteer booked on overlapping shifts. Leads get the same screens, limited to their group |
| Attendance (M5–M6) | Attendance list, late and missing, replacement requests | One tap from a dropped shift to sending replacement requests |
| Task progress (M7) | Progress by group, behind-schedule list | Groups behind schedule sorted to the top |
| Incidents (M8–M9) | Queue sorted by severity, incident detail with photo, confirm or adjust severity, send instructions, update status | High/critical incidents push every manager at the venue, repeating until one acknowledges |
| Chat | Same as volunteers, plus posting to the announcements channel | Managers can message anyone at the event |
| Points (M10) | Volunteer points list, manual adjustment | Adjustments need a reason, kept in the points log |

Managers use phones only, so every manager screen is designed phone-first. There is no web dashboard in the prototype.

### 4.4 Design principles

- **Glanceable in sunlight and in a crowd.** High contrast, 16 pt minimum body text, 48 px touch targets, primary action at the bottom within thumb reach.
- **Urgency has its own colour.** Red is reserved for incidents and severity; rewards and success use warm yellow and green, as in the storyboard.
- **Celebrate, don't nag.** Gamification shows progress and points earned. No-shows are recorded for managers but never shown to volunteers as lost points.
- **English first.** The prototype ships in English only, but every string lives in one file so other languages can be added without rewriting screens.
- **Accessible.** WCAG 2.2 AA, screen-reader labels on every control, no information carried by colour alone.

### 4.5 Offline and poor connectivity

Stadium networks saturate during events, so the full product caches today's shift and tasks and queues check-ins, task completions and incident reports until the connection returns. For the prototype this is lower priority, because interviews run on good connections. One rule still applies: an incident report never shows as sent until the server confirms it.

## 5. Part B — Backend and data requirements

### 5.1 Data model (Supabase Postgres)

Every operational table carries an `org_id` and `event_id`, so row-level security and future multi-tenant deployments use the same rule everywhere.

| Table | Purpose | Key columns |
| --- | --- | --- |
| `organizations` | Tenant (LA28, later UCLA, a stadium, an airport) | id, name, settings |
| `events` | A deployment window | id, org_id, name, starts_at, ends_at, timezone |
| `venues` | Physical location | id, event_id, name, address |
| `venue_codes` | The printed QR value and 6-digit fallback for a venue | venue_id, qr_value, short_code, active |
| `profiles` | One per auth user | id (= auth.users.id), name, email, emergency contact, age_confirmed_at |
| `memberships` | A person's role on an event | user_id, event_id, role (volunteer / lead / manager / admin), status (requested / approved) |
| `groups`, `group_members` | Volunteer groups and their lead | group: id, venue_id, lead_user_id · member: group_id, user_id |
| `shifts` | A scheduled slot | id, venue_id, group_id, role_name, starts_at, ends_at, capacity, created_by |
| `shift_assignments` | Who works a shift | shift_id, user_id, status (assigned / dropped / replaced / completed / no_show), late |
| `replacement_requests`, `replacement_offers` | Gap-filling flow | request: shift_assignment_id, reason, status · offer: request_id, user_id, status, responded_at |
| `check_events` | Check-in/out records | assignment_id, type (in / out), method (qr / code / manual), at |
| `tasks`, `task_assignments` | Work items | task: title, instructions, priority, due_at, group_id, shift_id, created_by · assignment: user_id, status, completed_at |
| `incidents` | Reports | reporter_id, venue_id, type, reported_severity, confirmed_severity, status, description, location, acknowledged_by, acknowledged_at |
| `incident_updates`, `incident_media` | Timeline and photos | incident_id, status, note, actor_id, at · storage path, delete_after |
| `conversations`, `conversation_members` | Channels and direct messages | conversation: event_id, kind (group_channel / announcements / direct), group_id · member: user_id, last_read_at, muted |
| `messages`, `message_reports`, `user_blocks` | Chat content and safety | message: conversation_id, sender_id, body, created_at · report: message_id, reporter_id, reason · block: blocker_id, blocked_id |
| `point_ledger`, `points_rules` | Append-only points log and the values for each action | user_id, event_id, delta, reason_code, source_id, awarded_by · reason_code, points |
| `notifications`, `push_tokens` | Delivery log | user_id, type, payload, sent_at, read_at · token, platform |
| `audit_log` | Who changed what | actor_id, table, row_id, before, after, at |

Badges, rewards and reward claims are deferred until after the prototype.

**Points are a ledger, not a counter.** A user's balance is the sum of `point_ledger` rows. This makes every award and deduction explainable to the volunteer, auditable by managers, and reversible by adding a correcting row.

### 5.2 Business logic

| Rule | Logic | Where it runs |
| --- | --- | --- |
| Check-in validity | The QR holds the venue's code. Valid for the volunteer's own assigned shift at that venue, from 30 min before start until shift end. Scanning again returns the existing check-in | Edge Function `check-in` |
| Late / no-show | Not checked in 15 min after start → late; not checked in by shift end → `no_show`, recorded with no point deduction | Scheduled job (pg_cron) every 5 min |
| Replacement | Volunteer taps "Can't make it" with a reason → manager or lead sees eligible volunteers (same group, no overlapping shift) and sends requests → first to accept is held → manager or lead confirms | Database functions + push |
| Task progress roll-up | Group / venue % complete; "behind schedule" when % complete trails the elapsed share of the shift by more than a threshold | Postgres view |
| Incident triage | Volunteer severity is provisional; a manager confirms or changes it, sends instructions and moves the status. High/critical pushes every manager at the venue every 2 min until one acknowledges | Database trigger → Edge Function |
| Points awards | Shift completed, task completed, replacement accepted, incident confirmed as valid; values come from `points_rules`; no deductions | Database triggers |
| Lead permissions | Leads can create and edit shifts and tasks only where `group_id` is their group | Row-level security |
| Chat permissions | People see only conversations they belong to; group members join their group channel automatically; direct messages only between people at the same event; a blocked user can't message you; reported messages go to managers | Row-level security + database functions |
| Anti-gaming | Points for incidents only after a manager confirms the report | Same triggers |

**Shift import and export (if time allows).** The manual shift editor stays the main way to create shifts. Two file formats add to it:

- **CSV import (managers).** A downloadable template with columns `date`, `start_time`, `end_time`, `venue`, `group`, `role`, `capacity` and an optional `volunteer_email`. Upload shows a preview with errors per row (unknown group, end before start, overlapping shift for a volunteer); nothing is saved until the manager confirms. Leads can import only rows for their own group. Runs as an Edge Function `import-shifts` with a dry-run mode.
- **.ics export (volunteers).** An "Add to calendar" button and a private calendar subscription link listing the volunteer's own shifts (title, time, venue). .ics is export only: it can't carry group, role, capacity or assignments, so it isn't used for import. Runs as an Edge Function `calendar-feed` behind a per-user secret token.

### 5.3 Realtime and notifications

The manager dashboard, incident queue, attendance list and chat use Supabase Realtime so they update without refreshing. Push notifications (incident alerts and status changes, replacement requests, direct messages, announcements, and shift reminders if time allows) go through Expo Push to Apple and Google. There is no SMS. Sign-in codes are emailed by Supabase Auth through a custom email provider such as Resend, because Supabase's built-in email has low sending limits.

### 5.4 Security and privacy

- **Row-level security on every table**, keyed on `memberships`: volunteers read their own rows and their group's; leads read and edit their group's shifts and tasks; managers read and edit their venue; admins work in the Supabase dashboard.
- **Incident photos may show members of the public.** They sit in a private storage bucket, are visible only to managers and the reporter through short-lived signed links, and are deleted 30 days after the event. The form reminds volunteers to photograph only what's needed and avoid faces where possible.
- **Location is captured only when an incident is submitted.** There is no location check at check-in in the prototype.
- **Chat safety:** every message can be reported or its sender blocked; reported messages are visible to managers; messages are kept for the event plus 30 days.
- Every lead or manager action that changes shifts, tasks, severity or points writes to `audit_log`.
- **Volunteers must be 18 or older.** Sign-up records an age confirmation, so no minors' data is collected.

### 5.5 State flows for the two hand-off loops

*Diagram in the PDF: "Replacement and incident loops · who acts at each step".*

Each box is a status value stored in the database (`replacement_requests.status`, `incidents.status`), so the app screens, notifications and manager dashboard all read the same state.

## 6. Recommended tech stack

Build the app in React Native with Expo and keep all data in Supabase. Next.js and Vercel make websites; they can't produce an installable iOS/Android app with a camera QR scanner and push notifications. Expo's EAS plays the role for phone apps that Vercel plays for websites: cloud builds, install links for testers, and instant over-the-air updates.

| Layer | Choice | Why |
| --- | --- | --- |
| Mobile app | React Native + Expo (TypeScript), Expo Router for navigation | One codebase for iOS and Android; React skills transfer |
| UI | NativeWind (Tailwind for React Native) plus a small in-house component library | Fast styling, consistent design tokens, well known to AI coding agents |
| Device features | expo-camera (QR), expo-notifications, expo-image-picker, expo-location (incident reports only) | Check-in, push, incident photos, incident location |
| Data fetching / state | supabase-js + TanStack Query; Zustand for local UI state | Caching, retries, instant feedback on task ticks |
| Offline (if time allows) | TanStack Query persisted cache + a small outbox for incident reports | Keeps the "never shows as sent until confirmed" rule simple |
| Database | Supabase Postgres with row-level security | Relational fits shifts, assignments, chat and ledgers; security is enforced in the database |
| Auth | Supabase Auth email one-time code, sent through a custom email provider (e.g. Resend) | No passwords, no SMS, no deep-link setup |
| Realtime | Supabase Realtime (Postgres changes + broadcast) | Live dashboard, incident queue, chat |
| Server logic | Supabase Edge Functions (Deno) + database triggers + pg_cron | Check-in validation, incident alerts, points, late/no-show checks |
| File storage | Supabase Storage, private bucket with signed links | Incident photos |
| Push | Expo Push Service | One API for Apple and Google; needs an EAS build, not Expo Go, on Android |
| Distribution | EAS Build internal distribution + EAS Update; TestFlight for outside iPhone testers | Testers install from a link; fixes ship between interviews without new installs |
| Monitoring | Sentry | Crash reports from test devices |
| CI | GitHub Actions: lint, typecheck, database tests; Supabase CLI migrations | Catches agent-written mistakes before they merge |
| AI coding agents | CLAUDE.md and AGENTS.md in the repo root with this PRD's rules, folder layout and commands | Claude Code and other agents follow the same conventions |

Library names reflect what was current as of mid-2026; confirm versions when you set up the project.

*Diagram in the PDF: "RALLY architecture · clients, Supabase, external services".*

The app never calls the push service directly; database changes trigger Edge Functions, which keeps every notification logged and permission-checked.

## 7. Non-functional requirements, metrics and roadmap

### 7.1 Non-functional requirements

For the prototype, only incident delivery and app startup apply. Scale, availability and load targets are for a live event.

| Area | Target |
| --- | --- |
| Incident delivery | Report reaches the manager queue within 5 s of connectivity; high/critical page sent within 10 s |
| Scale | Plan for tens of thousands of volunteers across many venues, with check-in spikes at shift start; load-test check-in at 10× a single venue's peak |
| Availability | 99.9% during event days; read-only offline mode when the backend is unreachable |
| App size and startup | Cold start under 2 s on a mid-range Android phone |
| Platforms | iOS 16+, Android 10+; manager web on current Chrome, Safari, Edge |
| Privacy | CCPA-compliant data export and deletion; incident data retention policy |

### 7.2 Success metrics

For the user interviews:

- Share of participants who complete each journey (join, check in, complete a task, report an incident, message someone, check out) without help
- Time to join an event, to check in, and to submit an incident report
- Usability rating after the session (for example the System Usability Scale)
- Top problems found, ranked by how many participants hit them

For a live event later: no-show rate, share of dropped shifts filled, time from incident report to acknowledgement and resolution, share of tasks completed on time, and points earned per active volunteer.

### 7.3 Phased roadmap

1. **Prototype (by November 24, 2026).** Everything in the prototype plan in section 1, working on phones with seeded data.
2. **Interviews and final app (by November 30, 2026).** User interviews, fixes, final build and pitch deck.
3. **Pilot event.** Offline queueing, shift reminders, rotating QR codes and location checks, then a small real event.
4. **Rewards and community.** Badges, sponsor rewards, local-business vouchers, more languages; LA28-scale load testing.
5. **Beyond LA28.** Multi-organization setup, a worker role with rewards off, templates for stadiums, marathons and airport operations.

## 8. Gaps found in the flows, and open questions

### 8.1 Gaps between the storyboards and the hierarchy

All of these are now addressed in sections 1 to 4, except open tasks volunteers can claim and the post-shift feedback prompt, which wait until after the prototype.

| Gap | Where | Proposed fix |
| --- | --- | --- |
| Step numbers drift by one: the storyboard's step 5 is check-in, but the hierarchy tags Venue Check-In as V4, and Task Instructions / Announcements as V5 | Volunteer hierarchy | Renumber the hierarchy to match the storyboard so design and engineering tickets reference the same step |
| Replacement offer (storyboard V3–V4) has no node in the hierarchy | Volunteer → Schedule | Add "Replacement Offers" under Schedule |
| Volunteers have only one-way Updates; managers have Messages | Both hierarchies | Add a Messages module with threads to lead and manager |
| No screen for the volunteer lead's manager view | Volunteer hierarchy (Sandra's note) | Add a "My Group" tab for leads: attendance, task progress, group chat |
| No manager step for creating shifts or schedules | Manager flow | Add "Create / import shifts" before M2, or confirm shifts come from LA28's existing system |
| No way for a volunteer to drop a shift; the replacement flow starts from someone "unable to attend" | Volunteer Schedule | Add "Can't make it" on Shift Details, which creates the replacement request |
| Storyboard 8 caption mentions location, but the form has no location field | Report an Incident | Attach GPS + venue automatically, with an optional "where exactly" text field |
| Life-threatening incidents route only to event managers | Emergency Report | For medical / safety types at high severity, show a "Call 911" prompt before the form |
| Points for unexpected tasks and useful feedback (long-term goal) have no flow | Tasks, Rewards | Add "Open tasks" volunteers can claim, and a post-shift feedback prompt |
| Forgotten check-out | Check In / Out | Auto check-out at shift end + 30 min, flagged for manager review |

### 8.2 Open questions

**Resolved** (see the prototype plan in section 1):

- Shifts: RALLY creates them; managers and leads edit them.
- Responders: none; managers handle incidents.
- No-shows: recorded, no deduction.
- Rewards: points only for the prototype.
- Managers: phones only.
- Language and age: English only; volunteers 18+.

**Still open:**

- Point values for each action (shift completed, task completed, replacement accepted, confirmed incident report).
- Can volunteers see each other's points (a leaderboard), or only their own?
- Do group channel messages send push notifications, or only show in the app?
- How many interview participants, and which journeys each one tests.
