# CLAUDE.md — RALLY

All project rules live in AGENTS.md so every coding agent on the team follows the same file. Claude Code loads it through this import:

@AGENTS.md

## Claude Code specifics

- Before writing code, read the Notion task's "Context for your coding agent" section (the user will paste it) and the PRD sections it names in `docs/PRD.md`.
- For anything larger than a small fix, propose a short plan first and wait for approval.
- After a schema change, run the type generation command from AGENTS.md before touching app code.
- Run `npm run lint`, `npm run typecheck` and, for database work, `npx supabase test db` before saying a task is done. Report what you ran and the result.
- Never run `npx supabase db reset` against a remote project, and never run commands that use the service-role key outside Edge Functions.
- Don't edit `lib/database.types.ts` or merged migrations by hand.
- Put rules that are only for your own machine in `CLAUDE.local.md` (gitignored), not here.
