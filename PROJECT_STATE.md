# Guild0 Project State

> Living repository context, verified against tracked code and configuration on 2026-07-31. Update this document after meaningful changes; historical cleanup material remains in `SUMMARY.md` and `CODEBASE_AUDIT.md`.

## 1. Project purpose and maturity

Guild0 is intended to become Discord server tooling with a web dashboard and a Discord bot. Today it is an early foundation, not a production-ready product: the web app can sign users in with Discord and display database-backed guild memberships, while the bot is not implemented.

## 2. Current architecture

This is a pnpm/Turborepo monorepo on Node.js 22+ and pnpm 10.33.4.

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

Use `corepack pnpm db:generate`, `corepack pnpm db:migrate`, `corepack pnpm db:push`, or `corepack pnpm db:studio` only with a `DATABASE_URL` provided through `packages/db/.env.local` or `packages/db/.env`. `db:push` changes a database directly and is not a migration substitute. The repository contains no documented rollback, backup, recovery, production deployment-order, or concurrency policy.

## 6. Development and verification

Use Node.js 22+ and Corepack pnpm 10.33.4 (`packageManager` is pinned). On this Windows Codex machine, prepend `C:\nvm4w\nodejs` to `PATH` if `pnpm --version` is not 10.33.4.

```sh
corepack pnpm install
corepack pnpm dev:web
corepack pnpm format:check
corepack pnpm lint
corepack pnpm check-types
corepack pnpm build
corepack pnpm check
```

`dev` runs all currently defined development tasks, which is presently the web app. `build:web` and `start:web` target only the web app. The root `check` command aggregates format checking, linting, type checking, and build; it does not run tests. No test script, test runner configuration, or test files are tracked.

**Current verification caveat:** on this Windows Codex machine, `corepack pnpm check` failed on 2026-07-31 when Turbo launched the web `format:check` task with pnpm 11.1.1, even though the root `corepack pnpm --version` reported 10.33.4. Direct non-mutating verification succeeded with the documented safe placeholders: Biome checked 52 files, all workspace TypeScript checks passed, and `next build` passed. The nested package-manager resolution issue is a tooling risk, not fixed by this documentation-only work.

Pull-request CI in `.github/workflows/check.yml` uses Node 22, installs pnpm 10.33.4, supplies safe build placeholders, and invokes `bun run check`. It does not run external-service integration tests.

## 7. Environment and deployment

Examples are scoped to `apps/web/.env.example`, `apps/bot/.env.example`, and `packages/db/.env.example`; real `.env*` files are ignored. Keep secrets in developer-local files or deployment-platform secret storage, never in Git. A `NEXT_PUBLIC_` value is public if referenced by client code; no tracked source reference to `NEXT_PUBLIC_URL` exists. All credentials must remain server-only.

Tracked web/auth/database source directly reads `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `DATABASE_URL`. `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_URL` appear in the web example and Turbo inputs, but their consumption is not directly visible in local source. `DISCORD_BOT_TOKEN` also appears there but is not read by tracked web source, so its current web ownership is inconsistent and should be resolved when a real bot or server-side Discord integration is introduced.

The documented web release sequence is build (`corepack pnpm build:web`), separate migration application (`corepack pnpm db:migrate`), and process startup (`corepack pnpm start:web`) for Node-hosted deployments. There is no verified hosting, staging, rollback, or backup procedure.

## 8. Known bugs and risks

- **BUG-001:** if the Better Auth client sign-in call rejects, the login button stays disabled because it never clears its loading state or reports an error.
- There is no test suite, so the implemented session redirect, Better Auth boundary, and data query have no automated regression coverage.
- The tracked initial migration creates `account.updated_at` as non-null without a database default, while the current Drizzle schema declares `defaultNow()`. This schema/migration drift is untested and can make a fresh database differ from the declared model.
- The root verification aggregate currently has the Windows nested-pnpm mismatch described above, which can prevent normal Turbo-based checks from running despite direct checks passing.
- Role values are stored and rendered but are not enforced as permissions; future management routes need server-side authorization at each data/mutation boundary.
- Guild data is only read from the database. Because no bot runtime or sync is implemented, the dashboard's “Add the bot” empty-state instruction does not correspond to working synchronization.
- The repository has no documented database backups, rollback/recovery procedure, deployment ordering, observability destination, rate-limit handling, privacy/data-retention policy, or concurrency policy.

## 9. Decisions requiring human input

- Whether to retain the unconsumed `@guild0/validations` public API until planned settings/member-role work begins.
- Whether to rename app workspaces to scoped packages before a bot package exists.
- Logging and observability policy/destination.
- Test framework and initial coverage scope.
- Dependency-upgrade cadence.

The CI-provider choice is resolved for the current repository: pull-request GitHub Actions is tracked. Revisit CI secrets only when it needs real external-service coverage.

## 10. Current progress

Foundational monorepo configuration, shared packages, database modeling/migration scaffolding, Discord OAuth, session gating, a guild-membership list, formatting/lint/type/build checks, and pull-request CI are complete. Product development remains at the initial dashboard foundation; no operational bot or management workflow exists.

## 11. Recommended next task

Add a focused test harness and tests for `requireSession()`, the guild-list data boundary, and the login failure state. This comes next because these are the only implemented product seams and BUG-001 cannot be safely fixed and protected from regression without component coverage. Keep guild management features, bot implementation, migrations, and dependency upgrades out of scope for that task.

## 12. Important files for future review

- `README.md`, `PROJECT_STATE.md`, `BUGS_FOUND.md`, `NEEDS_HUMAN_INPUT.md`, `CODEBASE_AUDIT.md`, and `SUMMARY.md`
- `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `biome.json`, `.github/workflows/check.yml`, `.gitignore`, and each workspace `package.json`
- `apps/web/src/app/**`, `apps/web/src/lib/auth/session.ts`, `apps/web/src/lib/data/guild-data.ts`, and `apps/web/next.config.ts`
- `packages/auth/src/index.ts`, `packages/auth/src/client.ts`, `packages/db/src/index.ts`, `packages/db/src/schema/**`, `packages/db/drizzle.config.ts`, and `packages/db/src/migrations/**`
- `apps/web/.env.example`, `apps/bot/.env.example`, and `packages/db/.env.example`

## 13. Documentation maintenance rule

Update this document after meaningful changes to architecture, features, database behavior, deployment, testing, security boundaries, or major open work. Keep historical findings in their dedicated records and add a clear current-status note instead of deleting useful history.
