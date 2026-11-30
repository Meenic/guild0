# Development

What is built today and how to work on it. The target design lives in
[ARCHITECTURE.md](./ARCHITECTURE.md); when one of its items lands, its
description moves here or into [features/](./features/).

Feature areas:

- [features/auth.md](./features/auth.md): Discord sign-in with Better
  Auth, sessions, the `/guilds` gate, sign-in errors.
- [features/database.md](./features/database.md): the Drizzle schema,
  the database client, migrations.

## Setup

- Node.js 22 or newer (`engines` in the root `package.json`). CI runs 22.
- pnpm 11.1.1, the `packageManager` in the root `package.json`. If pnpm is
  missing, activate it once with Corepack (`corepack enable`, then
  `corepack prepare pnpm@11.1.1 --activate`) and use plain `pnpm` after.
  Root commands and Turbo's child tasks must resolve the same pnpm
  version; if they differ, report it instead of changing the tooling.

```bash
pnpm install --frozen-lockfile
cp apps/web/.env.example apps/web/.env.local   # then fill it in
pnpm dev:web                                   # http://localhost:3000
```

Discord sign-in needs an application in the Discord Developer Portal with
the redirect `http://localhost:3000/api/auth/callback/discord`.

Drizzle Kit reads `DATABASE_URL` from `packages/db/.env.local` or
`packages/db/.env` (`packages/db/drizzle.config.ts`); copy
`packages/db/.env.example` to one of them before running `db:*` scripts.

There is no local database yet; the env files point at a Neon database.
`compose.yml` with Postgres 18 is the first roadmap item.

## Scripts

Run from the repository root.

| Script | What it does |
|---|---|
| `pnpm dev` / `pnpm dev:web` | Every workspace's `dev` task / only the dashboard (`next dev --port 3000`). Only `apps/web` has one today. |
| `pnpm build` / `pnpm build:web` | Production build through Turbo / of the dashboard only. Only `apps/web` builds; the packages export their TypeScript sources. |
| `pnpm start:web` | Serve the dashboard's production build. |
| `pnpm check` | `format:check`, `lint`, `check-types`, `build`, `test`, in that order. |
| `pnpm format:check` / `pnpm format` | Biome format check / write. |
| `pnpm lint` | Biome lint, read-only. |
| `pnpm check-types` | `tsc --noEmit` per workspace (`next typegen` first in `apps/web`). |
| `pnpm test` | Vitest, `apps/web` only. |
| `pnpm db:generate` | Write a migration from the schema diff. Opens no connection, but the config throws without a `DATABASE_URL`. |
| `pnpm db:migrate` | Apply pending migrations to `DATABASE_URL`. |
| `pnpm db:studio` | Drizzle Studio against `DATABASE_URL`. |
| `pnpm db:push` | Pushes the schema without a migration. Never use it; the roadmap removes it. |

The auth and db modules throw at import when their variables are unset,
so building the dashboard needs them (read from the code, not tested); CI
passes placeholders.

## Structure

```txt
apps/
  web/            Next.js 16 dashboard (App Router, React 19, React Compiler, Tailwind 4)
    src/app/        routes: / , /login, /guilds, /api/auth/[...all]
    src/components/ web-only components (auth/, guild/, layout/)
    src/hooks/      web-only hooks (empty)
    src/lib/        server helpers: auth/session.ts, data/guild-data.ts, discord-api.ts
  bot/            README only; the bot is planned
packages/
  auth/           @guild0/auth: Better Auth server config (.) and React client (./client)
  db/             @guild0/db: Drizzle client (.), schema (./schema), migrations
  ui/             @guild0/ui: Tailwind globals, Button, cn(), shared hooks (none yet)
  types/          @guild0/types: Discord API shapes and permission flags (unused)
  validations/    @guild0/validations: Zod schemas for settings and roles (unused)
  tsconfig/       shared tsconfig presets (base, nextjs, react-library)
```

Packages are consumed as TypeScript source (`exports` point at `src/`);
nothing is published.

### Where a new file goes

| New thing | Place |
|---|---|
| Route, layout or route handler | `apps/web/src/app/` |
| Component or hook used only by the dashboard | `apps/web/src/components/<area>/`, `apps/web/src/hooks/` |
| Server-side data access for the dashboard | `apps/web/src/lib/data/` |
| Component, hook or utility shared by apps | `packages/ui/src/` |
| Table or relation | `packages/db/src/schema/`, exported from its `index.ts`; then `pnpm db:generate` |
| Discord data shape shared by web and bot | `packages/types/src/` |
| Input schema shared by web and bot | `packages/validations/src/` |
| Test | next to the file it tests, as `*.test.ts(x)` |

## Routes

| Route | What it does |
|---|---|
| `/` | Static landing page. |
| `/login` | Discord sign-in button. |
| `/guilds` | Needs a session (else redirect to `/login`); lists the user's `guild_member` rows with their guilds. Nothing writes those rows yet, so it shows "No servers found. Add the bot to a server first." |
| `/api/auth/[...all]` | Better Auth's handler (`GET`, `POST`). |

There are no guild pages, mutations, error or not-found boundaries, and
no `proxy.ts`. `next.config.ts` turns on the React Compiler, allows
images from `cdn.discordapp.com` only, and sets four response headers on
every path (`X-Frame-Options: DENY`, `X-Content-Type-Options`,
`Referrer-Policy`, `Strict-Transport-Security`).

## Testing

Vitest 4 in `apps/web` only (decision 2), with jsdom, Testing Library and
MSW. `apps/web/vitest.config.ts` sets the jsdom URL to
`http://localhost:3000`.

| File | Covers |
|---|---|
| `src/lib/auth/session.test.ts` | `requireSession` returns a session, or redirects to `/login` (Better Auth and Next mocked). |
| `src/lib/data/guild-data.test.ts` | `getUserGuildList` scopes the query to the user and passes errors through (`db` mocked). |
| `src/components/auth/login-button.test.tsx` | The sign-in button recovers from a network failure and a returned error, with and without a message, and stays loading on success (MSW). |

No test touches a real database; `test/db-integration` on the roadmap
adds that.

## CI

`.github/workflows/check.yml` runs on pull requests and on pushes to
`main`: Ubuntu, Node 22, pnpm 11.1.1 through Corepack,
`pnpm install --frozen-lockfile`, then `pnpm check` with placeholder
env values. No secrets, no database. Required status checks stay off
while we push to `main` directly (decision 6).

## Environment variables

Examples live next to the runtime that reads them:
`apps/web/.env.example`, `apps/bot/.env.example`,
`packages/db/.env.example`. Real `.env*` files are gitignored. Next.js
loads `apps/web/.env*`; Drizzle Kit loads `packages/db/.env.local` and
`.env`.

| Variable | Read by | Notes |
|---|---|---|
| `DATABASE_URL` | `packages/db/src/index.ts`, `drizzle.config.ts` | Required; both throw without it. |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | `packages/auth/src/index.ts` | Required; it throws without them. |
| `BETTER_AUTH_SECRET` | Better Auth | Signs and encrypts sessions. Better Auth throws when no secret is set, and in production when the default one is used; it warns under 32 characters. Generate with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Better Auth | The app's base URL; the Discord callback is `<BETTER_AUTH_URL>/api/auth/callback/discord`. Set per environment. |
| `DISCORD_BOT_TOKEN` | nothing yet | In the web example, Turbo's `env` and CI. Belongs to the bot only; `chore/env-cleanup` removes it from the web side. |
| `NEXT_PUBLIC_URL` | nothing | In the web example, Turbo's `NEXT_PUBLIC_*` and CI. `chore/env-cleanup` drops it. |

In deployment, set these in the platform's secret settings, with a
separate database credential and Discord redirect per environment.
