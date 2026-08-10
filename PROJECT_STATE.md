# Guild0 Project State

> Living repository context, verified against tracked code and configuration on 2026-07-31. Update this document after meaningful changes; historical cleanup material remains in `SUMMARY.md` and `CODEBASE_AUDIT.md`.

## 1. Project purpose and maturity

Guild0 is intended to become Discord server tooling with a web dashboard and a Discord bot. Today it is an early foundation, not a production-ready product: the web app can sign users in with Discord and display database-backed guild memberships, while the bot is not implemented.

## 2. Current architecture

This is a pnpm/Turborepo monorepo on Node.js 22+ and pnpm 11.1.1.

- `apps/web` is the only runnable application: Next.js 16 App Router, React 19, Tailwind CSS 4, and the React Compiler.
- `apps/bot` contains only a README and environment example; it has no package manifest, scripts, or runtime.
- `packages/auth` configures Better Auth and exports its browser client and Next.js handler adapter.
- `packages/db` owns the Neon HTTP/Drizzle database client, PostgreSQL schema, Drizzle configuration, and one migration.
- `packages/ui` owns shared Tailwind styling, utilities, and the reusable Button component. Web-only components stay in `apps/web`.
- `packages/types` exports Discord API-shaped TypeScript interfaces and permission constants; `packages/validations` exports Zod schemas. Neither is currently consumed by the web app.
- `packages/tsconfig` owns shared TypeScript base, Next.js, and React-library configs.

## 3. Implemented behavior

- `/` renders a simple landing page.
- `/login` renders a Discord sign-in button.
- `POST` and `GET` at `/api/auth/[...all]` are delegated to Better Auth.
- `/guilds` requires a session, redirects unauthenticated visitors to `/login`, and queries `guild_member` rows for the session user with their related guilds. It renders a card, role label, and Discord CDN guild icon when available.
- The root layout provides system-aware theme support and shared CSS; the Next config enables the React Compiler, limits remote images to Discord's CDN, and sets four security response headers.

There are no guild-detail or settings routes, mutations, bot synchronization, Discord bot API calls, administration controls, background jobs, webhooks beyond Better Auth, or error/not-found boundaries.

## 4. Authentication and authorization

Better Auth uses a Drizzle adapter and Discord OAuth with `identify`, `email`, and `guilds` scopes. It maps the Discord profile to `discordId`, handles its routes through the app handler, and configures Next.js cookie support. `requireSession()` is an implemented page-level session gate for `/guilds`.

The only confirmed data-access restriction is `guildMember.userId = session.user.id` in the guild-list query. Dashboard role values exist in the schema and are displayed, but there is no implemented role-based authorization, guild-detail authorization, mutation authorization, or API authorization policy to verify. No `middleware.ts` or `proxy.ts` is tracked.

## 5. Database and persistence

`@guild0/db` uses Drizzle ORM with the Neon HTTP driver and PostgreSQL. The schema defines Better Auth user/session/account/verification tables plus `guild`, `guild_member`, and `guild_setting` tables and relations. A single tracked Drizzle migration (`0000_fixed_maestro.sql`) and metadata are present.

Use `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:push`, or `pnpm db:studio` only with a `DATABASE_URL` provided through `packages/db/.env.local` or `packages/db/.env`. `db:push` changes a database directly and is not a migration substitute. The repository contains no documented rollback, backup, recovery, production deployment-order, or concurrency policy.

## 6. Development and verification

**Current status note (2026-08-07):** a focused Vitest harness is implemented in `apps/web`, and BUG-001 is resolved with coverage for both pre-redirect failures, the message-less fallback, and the non-redirecting success path. Post-provider OAuth error ownership remains an undecided investigation under NHI-007.

Use Node.js 22+ and pnpm 11.1.1 (`packageManager` is pinned). Use plain `pnpm` commands after the pinned version is available; Corepack is an optional one-time activation mechanism.

```sh
pnpm install
pnpm dev:web
pnpm format:check
pnpm lint
pnpm check-types
pnpm build
pnpm test
pnpm check
```

`dev` runs all currently defined development tasks, which is presently the web app. `build:web` and `start:web` target only the web app. Vitest is configured in `apps/web` only; `packages/auth` and `packages/db` were evaluated but intentionally have no test files or Vitest setup because all three currently tested seams live in the web app. The three test files are `apps/web/src/lib/auth/session.test.ts`, `apps/web/src/lib/data/guild-data.test.ts`, and `apps/web/src/components/auth/login-button.test.tsx`. A root/Turbo `test` task is tracked, and the root `check` command aggregates format checking, linting, type checking, build, and tests.

**Package-manager status:** the previous nested Turbo mismatch between root pnpm 10.33.4 and child pnpm 11.1.1 is resolved: both root and Turbo child tasks now resolve pnpm 11.1.1. The prior mismatch remains documented as historical information in `CODEBASE_AUDIT.md`.

Pull-request CI in `.github/workflows/check.yml` uses Node 22, activates pnpm 11.1.1, reports its resolved version, supplies safe build placeholders, and invokes `pnpm check`. It does not run external-service integration tests.

## 7. Environment and deployment

Examples are scoped to `apps/web/.env.example`, `apps/bot/.env.example`, and `packages/db/.env.example`; real `.env*` files are ignored. Keep secrets in developer-local files or deployment-platform secret storage, never in Git. A `NEXT_PUBLIC_` value is public if referenced by client code; no tracked source reference to `NEXT_PUBLIC_URL` exists. All credentials must remain server-only.

Tracked web/auth/database source directly reads `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `DATABASE_URL`. `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_URL` appear in the web example and Turbo inputs, but their consumption is not directly visible in local source. `DISCORD_BOT_TOKEN` also appears there but is not read by tracked web source, so its current web ownership is inconsistent and should be resolved when a real bot or server-side Discord integration is introduced.

The documented web release sequence is build (`pnpm build:web`), separate migration application (`pnpm db:migrate`), and process startup (`pnpm start:web`) for Node-hosted deployments. There is no verified hosting, staging, rollback, or backup procedure.

## 8. Known bugs and risks

- The tracked initial migration creates `account.updated_at` as non-null without a database default, while the current Drizzle schema declares `defaultNow()`. This schema/migration drift is untested and can make a fresh database differ from the declared model.
- Package-manager tooling is pinned to pnpm 11.1.1; any future root/child version divergence should be treated as an environment mismatch.
- Role values are stored and rendered but are not enforced as permissions; future management routes need server-side authorization at each data/mutation boundary.
- Guild data is only read from the database. Because no bot runtime or sync is implemented, the dashboard's “Add the bot” empty-state instruction does not correspond to working synchronization.
- The repository has no documented database backups, rollback/recovery procedure, deployment ordering, observability destination, rate-limit handling, privacy/data-retention policy, or concurrency policy.

## 9. Decisions requiring human input

- Whether to retain the unconsumed `@guild0/validations` public API until planned settings/member-role work begins.
- Whether to rename app workspaces to scoped packages before a bot package exists.
- Logging and observability policy/destination.
- **Resolved (NHI-005):** Vitest is the selected test framework and is scoped to `apps/web` only.
- Dependency-upgrade cadence.
- **NHI-007 (open investigation, not a confirmed bug):** Decide which route should own post-Discord-redirect OAuth failures such as token exchange, profile fetch, account linking, and session creation. This pre-redirect fix does not handle them. Because `LoginButton` does not pass `errorCallbackURL` and Better Auth's `onAPIError.errorURL` is not configured, they currently fall back to Better Auth's own `/api/auth/error` route; no Guild0-owned route currently reads a resulting error query parameter. Decide whether `LoginButton` should pass `errorCallbackURL`, whether `onAPIError.errorURL` should be configured, and how development's Better Auth error page and production's redirect behavior should be unified.

The CI-provider choice is resolved for the current repository: pull-request GitHub Actions is tracked. Revisit CI secrets only when it needs real external-service coverage.

## 10. Current progress

Foundational monorepo configuration, shared packages, database modeling/migration scaffolding, Discord OAuth, session gating, a guild-membership list, formatting/lint/type/build checks, and pull-request CI are complete. Product development remains at the initial dashboard foundation; no operational bot or management workflow exists.

## 11. Recommended next task

Investigate and decide NHI-007 without assuming it is a confirmed bug: choose which Guild0-owned route should present post-Discord-redirect OAuth failures, whether `LoginButton` should pass `errorCallbackURL`, whether Better Auth's `onAPIError.errorURL` should be configured, and how the development error page and production redirect behavior should be unified. No current Guild0-owned route receives or reads such an error callback parameter.

## 12. Important files for future review

- `README.md`, `PROJECT_STATE.md`, `BUGS_FOUND.md`, `NEEDS_HUMAN_INPUT.md`, `CODEBASE_AUDIT.md`, and `SUMMARY.md`
- `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `biome.json`, `.github/workflows/check.yml`, `.gitignore`, and each workspace `package.json`
- `apps/web/src/app/**`, `apps/web/src/lib/auth/session.ts`, `apps/web/src/lib/data/guild-data.ts`, and `apps/web/next.config.ts`
- `packages/auth/src/index.ts`, `packages/auth/src/client.ts`, `packages/db/src/index.ts`, `packages/db/src/schema/**`, `packages/db/drizzle.config.ts`, and `packages/db/src/migrations/**`
- `apps/web/.env.example`, `apps/bot/.env.example`, and `packages/db/.env.example`

## 13. Documentation maintenance rule

Update this document after meaningful changes to architecture, features, database behavior, deployment, testing, security boundaries, or major open work. Keep historical findings in their dedicated records and add a clear current-status note instead of deleting useful history.
