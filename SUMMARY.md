# Cleanup Summary

> Historical record. This file summarizes prior cleanup rounds, including statements that were true at the time of those rounds. For the current repository baseline, use [PROJECT_STATE.md](PROJECT_STATE.md). Historical entries are retained rather than rewritten.

## Structure & Organization

- Added root `AGENTS.md` with workspace responsibilities, command conventions, and code placement guidance.
- Updated the root workspace table to include `packages/types` and `packages/validations`.
- Added tracked hook-location notes under `apps/web/src/hooks` and `packages/ui/src/hooks`.
- Removed the empty dashboard route-group layout and the unreferenced logout button component.

## Naming & Consistency

- Updated web metadata from generated defaults to `Guild0` product copy.
- Deferred app workspace package renaming until the bot workspace has a real package.

## Duplication & Dead Code

- Removed unused Discord API/avatar helpers, leaving only the used `guildIconUrl` helper.
- Removed the unused `@guild0/validations` dependency from `apps/web`.
- Removed confirmed unused package dependencies: `dotenv` from `@guild0/auth`, plus `next-themes`, `zod`, `@turbo/gen`, and `@types/node` from `@guild0/ui`.
- Deferred removal of planned shared validation/type exports until product direction is clear.

## Tests

- No test suite exists yet. This was deferred because selecting and wiring a runner is larger than a cleanup-only pass.

## Documentation

- Updated `README.md` to use `corepack pnpm`, prefer `.env.local`, document `format:check`, and state that no test suite exists yet.
- Updated `apps/web/AGENTS.md` to use the actual repo verification commands.
- Added this `SUMMARY.md`.

## Error Handling & Logging

- Replaced auth/db env non-null assertions with explicit package-scoped setup errors.
- Deferred logging policy changes until a logging destination is chosen.

## Dependencies

- Pinned external package specs to the current lockfile resolutions.
- Deferred dependency upgrades to a separate behavior-aware upgrade pass.

## Config & Secrets

- Made `apps/web/.env.example` placeholders more concrete and valid-length for local setup.
- Deferred CI config until provider and env/secret strategy are decided. This was resolved in the subsequent Round 2 section.

## Formatting & Lint

- Changed workspace `lint` scripts to non-mutating `biome lint`.
- Added `format:check` scripts through Turbo for non-writing formatter validation.

## Bugs Found

- BUG-001 remains logged: login button loading state does not recover on sign-in failure.
- BUG-002 was resolved by removing the unreferenced `avatarUrl` helper that contained the malformed-id crash.

## Needs Human Input

- Keep or remove the planned `packages/validations` public API.
- Choose CI provider and secret strategy.
- Decide app workspace package naming before adding a real bot package.
- Choose logging policy/destination.
- Select test framework and initial coverage targets.
- Decide dependency upgrade cadence.

## Round 2

### Verification & Scope

- Recounted round 1 directly from `CODEBASE_AUDIT.md`: 18 checked plus 6 deferred equals 24, so its checkpoint was accurate.
- Added concrete Round 2 evidence for every audit category after reading all 31 TypeScript/TSX modules, all manifests and quality configs, all route/session/data seams, all tracked environment examples, and the root/workspace guidance.
- Confirmed there were no post-round-1 source changes before this pass; the new findings were omissions from the earlier audit.
- Left the DB/auth test harness, major dependency upgrades, and rate-limiter infrastructure decision out of scope as directed. Root `AGENTS.md` was re-read and not changed.

### Structure, Naming & Dead Code

- Found no large or mixed-responsibility module that would benefit from another split; the largest hand-written modules are cohesive schema, auth configuration, and UI component files.
- Normalized the login heading to the established `Guild0` product spelling.
- Removed the unimported web environment schema and its unused web-only Zod dependency.
- Removed the stale `apps/web` dependency on `@guild0/types` without removing the planned shared package.
- Removed the unreferenced UI lint tsconfig and derived the guild-card role type from the database schema instead of repeating the enum values.

### Tests, Documentation & Quality

- Verified that all 87 pre-cleanup tracked files contained no test command, runner config, or test file. Non-helper coverage requires the explicitly excluded DB/auth harness, so the existing test deferral remains.
- Updated the web README to reflect the protected `/guilds` page, current next steps, and Corepack pnpm command convention.
- Closed the UI verification gap by including shared components in Biome and formatting the existing button component.
- Added a pull-request GitHub Actions workflow and root `check` aggregate. CI installs pnpm `10.33.4`, uses safe placeholder build values, and invokes the suite through `bun run check` as requested.
- Added no package dependency. The workflow uses official GitHub checkout/Node setup actions and the verified Bun setup action solely to provide the CI runtimes.
- Final verification passed a frozen offline install followed by `bun run check` (format check, lint, type-check, and production build). The repository still has no test script or test files, so there was no test suite to execute.

### Bugs & Human Input

- Found no new bug during Round 2; BUG-001 remains open and BUG-002 remains resolved.
- Resolved the earlier CI-provider decision in favor of GitHub Actions because the repository has a GitHub remote and no evidence of another CI provider.
- Preserved the remaining round-1 human decisions for later focused work.
