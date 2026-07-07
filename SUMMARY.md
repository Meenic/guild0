# Cleanup Summary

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
- Deferred CI config until provider and env/secret strategy are decided.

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
