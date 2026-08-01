# Codebase Audit

> Historical audit record. The round findings below describe the repository at the time each round was performed; they are preserved for traceability. For the current verified baseline, use [PROJECT_STATE.md](PROJECT_STATE.md).

## Current status note

- Original repository baseline verified on 2026-07-31.
- pnpm tooling status updated on 2026-08-01 after the pnpm 11.1.1 upgrade.
- The tracked pull-request workflow is now `.github/workflows/check.yml`; earlier references to the absence of CI are historical baseline statements.
- No test script, runner configuration, or test files are tracked.
- BUG-001 remains open; BUG-002 is resolved.
- Open human decisions are the planned validations package, app package naming, logging policy, testing strategy, and dependency-upgrade cadence. The CI-provider decision is resolved.
- The pnpm 10/11 root-versus-Turbo-child mismatch recorded below is historical; it was resolved by the later pnpm 11.1.1 tooling upgrade.

Round 1 checkpoint: 24/24 resolved or deferred. Cleanup pass complete.
Round 2 checkpoint: 8/8 resolved or deferred. Cleanup pass complete.

## Verification Commands Detected

- Package manager: `pnpm@10.33.4` via Corepack, matching `packageManager` in `package.json`.
- Local command convention in this Codex environment: prepend `C:\nvm4w\nodejs` to `PATH` so Turbo package scripts resolve pnpm 10 instead of the ambient Codex pnpm 11 shim.
- Lint: `corepack pnpm lint` - passes.
- Format check: `corepack pnpm format:check` - passes.
- Type-check baseline: `corepack pnpm check-types` - passes when pnpm 10 is first on `PATH`.
- Build baseline: `corepack pnpm build` - passes when web env variables are supplied by local `.env.local` or exported in the shell.
- Test suite: no test script, test runner config, or test files detected.
- CI config: the current tracked repository has `.github/workflows/check.yml`. The absence statement in the original round evidence is historical; Round 2 records the workflow addition below.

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
- [x] DOC-003 (low): `SUMMARY.md` does not exist yet; create it at the end with changes by audit category plus bug/human-input summaries.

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

## Round 2

Round 1 recount: 18 checked items plus 6 deferred items equals 24 total, so the previous `24/24` checkpoint is accurate. The empty `Tests` heading is a presentation artifact from moving TST-001 into `Deferred`, not a missing twenty-fifth item.

No commits or source changes landed after the round-1 summary (`e784f74`) before this audit began. The findings below are gaps missed by round 1, not regressions from newer application work.

### Structure & Organization

- Evidence: read all 31 tracked TypeScript/TSX source modules and ranked the hand-written files by line count. The largest are the 96-line generated-style auth schema, 65-line shared button, and 64-line Better Auth configuration; each is cohesive, and the web route/page modules already separate session access, data access, URL construction, and presentation. No Round 2 structural split is justified.

### Naming & Consistency

- Evidence: checked all 7 package manifests, all 3 page headings, and root metadata/product copy. Package naming remains the deferred NAM-002 decision; one remaining visible heading still conflicts with the established `Guild0` spelling.
- [x] NAM-201 (low): `apps/web/src/app/(auth)/login/page.tsx` still renders lowercase `guild0` while metadata, README files, and the landing page use `Guild0`.

### Duplication & Dead Code

- Evidence: traced imports/exports across all 31 TypeScript/TSX modules and mapped every direct package dependency to source, CSS, or tool configuration. This found three unreferenced artifacts and one duplicated database-derived union; no other currently consumed helper or component is orphaned.
- [x] DED-201 (med): `apps/web/src/env.ts` is never imported, so its schema never validates the application environment; it is also the web workspace's only use of Zod.
- [x] DED-202 (low): `apps/web` still declares `@guild0/types` after DED-001 removed the last import. Keep the planned shared package, but remove this unused consumer dependency.
- [x] DED-203 (low): `packages/ui/tsconfig.lint.json` has no script, config extension, or repository reference and duplicates the active `tsconfig.json` scope.
- [x] DED-204 (low): `guild-card.tsx` repeats the database `dashboard_role` values in a local `DashboardRole` union even though the component already consumes database schema types.

### Tests

- Evidence: searched all 87 tracked files, all 7 package manifests, and Turbo configuration for test scripts, runner configuration, `*.test.*`, `*.spec.*`, and test API imports; there are 0 test files and no test command. The non-pure seams are the single Better Auth route handler, 2 session helpers, and 1 database query helper. Covering those needs the DB/auth harness explicitly excluded from Round 2, so TST-001 remains deferred and no test item is opened here.

### Documentation

- Evidence: re-read the root README, both workspace READMEs, root `AGENTS.md`, and `apps/web/AGENTS.md` against current routes, scripts, and imports. Root guidance is current and root `AGENTS.md` needs no factual correction; the web README still describes removed or already-completed work.
- [x] DOC-201 (med): `apps/web/README.md` claims active Zod environment validation, omits `/guilds`, says the dashboard/session protection are future work, and bypasses the documented Corepack command convention.

### Error Handling & Logging

- Evidence: read the only route handler, both session helpers, the sole database query helper, and the auth/db initialization paths. The handler delegates entirely to Better Auth, the session guard redirects explicitly, and both package initializers throw package-scoped setup errors. The only raw log is the already-deferred ERR-002 user-create notice; no new blocking item was found.

### Dependencies

- Evidence: checked every dependency in the 6 runnable workspace manifests against TypeScript imports, CSS imports, PostCSS/Next configuration, and CLI ownership. DED-201 and DED-202 account for the two newly confirmed removable declarations; remaining apparently indirect entries support React/shadcn/Tailwind tooling. Major upgrades remain explicitly out of scope under DEP-002.

### Config & Secrets

- Evidence: read all 3 tracked `.env.example` files, both gitignore files, root/Turbo/package-manager configuration, and searched for committed credential patterns. Only documented placeholders are tracked. No `.github`, CircleCI, GitLab, Azure, Jenkins, Buildkite, TeamCity, or Travis config exists, while `origin` is GitHub; there is no evidence of a deliberately different CI provider.
- [x] CFG-201 (med): Add a pull-request GitHub Actions workflow that installs the pinned pnpm toolchain and runs the requested `bun run check` aggregate with safe build-time placeholders. Official `actions/checkout` and `actions/setup-node` actions provide repository/Node setup; the verified `oven-sh/setup-bun` action is required because CI invokes the aggregate through Bun. No package dependency was added.

### Formatting & Lint

- Evidence: inspected all 6 runnable workspace script sets and all 5 Biome configurations, then invoked Biome directly on every source area. The standard commands are non-mutating, but the UI config processes 8 files and explicitly ignores its entire component directory; a direct check of `button.tsx` confirms 0 files are processed.
- [x] FMT-201 (med): Include `packages/ui/src/components` in Biome lint/format checks and normalize the existing shared button to the repository format.
