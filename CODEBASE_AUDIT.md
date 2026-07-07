Checkpoint: 23/24 resolved or deferred. Deferred cleanup-scope items; working on DOC-003.

# Codebase Audit

## Verification Commands Detected

- Package manager: `pnpm@10.33.4` via Corepack, matching `packageManager` in `package.json`.
- Local command convention in this Codex environment: prepend `C:\nvm4w\nodejs` to `PATH` so Turbo package scripts resolve pnpm 10 instead of the ambient Codex pnpm 11 shim.
- Lint: `corepack pnpm lint` - passes.
- Format check: `corepack pnpm format:check` - passes.
- Type-check baseline: `corepack pnpm check-types` - passes when pnpm 10 is first on `PATH`.
- Build baseline: `corepack pnpm build` - passes when web env variables are supplied by local `.env.local` or exported in the shell.
- Test suite: no test script, test runner config, or test files detected.
- CI config: no `.github` or other CI workflow config detected.

## Structure & Organization

- [x] STR-001 (med): Repo-level contributor/agent conventions are missing; guidance exists only under `apps/web/AGENTS.md`, so new contributors do not get monorepo-wide placement and command guidance from the root.
- [x] STR-002 (med): Root `README.md` workspace map omits `packages/types` and `packages/validations`, making shared-code ownership unclear.
- [x] STR-003 (low): shadcn hook aliases and the `@guild0/ui/hooks/*` export point at hook locations that are not tracked in the repo.
- [x] STR-004 (low): `apps/web/src/app/(dashboard)/layout.tsx` is an empty pass-through layout with no current responsibility.
- [x] STR-005 (low): `apps/web/src/components/auth/logout-button.tsx` is an orphaned component with no imports.

## Naming & Consistency

- [x] NAM-001 (low): App metadata still uses the generated create-next-app description and lowercase `guild0`, while docs and product copy use `Guild0`.

## Duplication & Dead Code

- [x] DED-001 (med): `apps/web/src/lib/discord-api.ts` contains unused Discord API/avatar helpers; only `guildIconUrl` is currently referenced.
- [x] DED-002 (med): `apps/web` declares `@guild0/validations` but does not import it.
- [x] DED-003 (med): Several direct dependencies/devDependencies appear unused by their owning workspace (`packages/auth` has `dotenv`; `packages/ui` has unused runtime/dev entries). Each removal must be confirmed by repo references and verification.

## Tests


## Documentation

- [x] DOC-001 (med): Root setup docs do not mention Corepack/project pnpm version enforcement or the env requirements needed for build/type checks from a fresh clone.
- [x] DOC-002 (med): `apps/web/AGENTS.md` contains generic stale verification commands (`bun run ...`) instead of the actual pnpm/Turbo commands in this repo.
- [ ] DOC-003 (low): `SUMMARY.md` does not exist yet; create it at the end with changes by audit category plus bug/human-input summaries.

## Error Handling & Logging

- [x] ERR-001 (med): `packages/db/src/index.ts` and `packages/auth/src/index.ts` read required env vars with non-null assertions, producing unclear runtime failures when setup is incomplete.

## Dependencies

- [x] DEP-001 (med): Most external dependencies use caret/range specifiers even though the lockfile pins current resolutions; exact specifiers would make fresh installs less surprising.
- [x] DEP-003 (med): Ambient pnpm mismatch can break commands: Codex PATH resolved pnpm 11.7.0 while the project declares and installed with pnpm 10.33.4.

## Config & Secrets

- [x] CFG-001 (med): `apps/web/.env.example` contains a copyable `BETTER_AUTH_SECRET` command string instead of a valid placeholder and uses a vague database URL placeholder.

## Formatting & Lint

- [x] FMT-001 (high): Workspace `lint` scripts run `biome lint --write`, so the nominal lint command can mutate source during verification.
- [x] FMT-002 (med): There is no explicit non-mutating format-check script; `format` only writes fixes.

## Deferred

- NAM-002 (low): Deferred - renaming app workspace packages changes package identity and should wait until the bot workspace gets a real package.
- DED-004 (low): Deferred - removing planned public workspace exports requires product direction on upcoming settings/member-role flows.
- TST-001 (med): Deferred - adding a test runner and deciding test scope is larger than a cleanup-only pass.
- ERR-002 (low): Deferred - replacing raw auth logs needs a logging destination/policy.
- DEP-002 (low): Deferred - version upgrades can change behavior and should be handled as an upgrade pass.
- CFG-002 (low): Deferred - adding CI requires a provider and secret/env strategy decision.
