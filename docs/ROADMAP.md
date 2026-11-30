# Roadmap

The work queue. Each item is one commit straight to `main` while Guild0
is undeployed (decision 6 in [ARCHITECTURE.md](./ARCHITECTURE.md)); a
session picks up the first unchecked item. The design behind the items
is in [ARCHITECTURE.md](./ARCHITECTURE.md). Tick an item in the commit
that completes it.

## Done

The dashboard foundation: the monorepo, Discord sign-in, the `/guilds`
list, Biome, Vitest and CI (see [DEVELOPMENT.md](./DEVELOPMENT.md)).
The working agreement and these docs landed on 2026-11-30.

## Phase 1: foundation

In this order.

- [ ] `chore/local-postgres`: `compose.yml` with `postgres:18`, its
  volume mounted at `/var/lib/postgresql` (decision 4); swap
  `drizzle-orm/neon-http` for `drizzle-orm/node-postgres` with `pg` and
  drop `@neondatabase/serverless` (decision 5); migrations read a direct
  URL; update the `.env.example` files and DEVELOPMENT.md setup.
- [ ] `chore/remove-db-push`: drop the `db:push` scripts from the root and
  `packages/db`.
- [ ] `chore/env-cleanup`: `DISCORD_BOT_TOKEN` out of
  `apps/web/.env.example`, Turbo's task `env` and CI; mark the Better Auth
  variables required in the example; drop `NEXT_PUBLIC_URL` if still
  unused.
- [ ] `test/db-integration`: tests for `@guild0/db` against a throwaway
  Postgres 18 container, run in CI as a service container.
- [ ] `fix/oauth-error-route`: Discord sign-in failures after the redirect
  (token exchange, profile fetch, account linking, session creation) land
  on Better Auth's own `/api/auth/error` page. Send them to a Guild0 page
  instead: pass `errorCallbackURL` to `signIn.social`, which overrides
  `onAPIError.errorURL`, and show the `error` query parameter on
  `/login` (see [features/auth.md](./features/auth.md#sign-in-errors)).

Checked and dropped on 2026-11-30: `fix/account-updated-at-migration`.
The schema and migration `0000` agree (`drizzle-kit generate` reports no
changes); see [features/database.md](./features/database.md#known-gaps).

## Phase 2: bot

- [ ] `feat/bot-package`: `apps/bot` as a real workspace (discord.js,
  TypeScript, `dev`/`build`/`start`, its own `.env.example` with the bot
  token), connecting to the gateway with the `Guilds` intent. Write
  `docs/features/discord.md` first: Developer Policy, rate limits,
  intents, what the bot stores.
- [ ] `feat/guild-sync`: on guild create, update and delete, upsert the
  `guild` row or mark it inactive, in a transaction; a resync of all
  guilds on startup.

## Phase 3: dashboard

- [ ] `feat/guild-membership-sync`: on sign-in or visit, read the user's
  guilds from Discord and keep `guild_member` rows for guilds where the
  bot is active, with the role derived from their permissions. Without
  this, `/guilds` stays empty.
- [ ] `feat/guild-page`: `/guilds/[guildId]` with the authorization check
  next to the data (session user, then role); not-found for anything the
  user cannot see.
- [ ] `feat/welcome-message`: set a welcome channel and message on the
  guild page; the bot posts it on `GUILD_MEMBER_ADD`. Before starting,
  the owner enables the Server Members intent in the Developer Portal.
  Discord's docs conflict on when that needs review (apps under 10,000
  users toggle it; the Gateway page still mentions verification at 100
  servers), so check the current docs then.

## Later

Recorded 2026-11-30 unless noted.

- Dependency upgrades: Better Auth 1.6 is behind 1.7; review Next, React,
  Turbo, Biome and Tailwind at the same time, with changelogs. After
  phase 1, so a database test exists first.
- Logging policy (NHI-004, 2026-07-07): plain server logs until there
  is somewhere to send them; then a small logger wrapper. The only log
  today is the new-user notice in `packages/auth/src/index.ts`.
- `@guild0/validations` (NHI-001, 2026-07-07): nothing imports it. Use it
  for the welcome-message form, or delete it if that item does not need
  it. `@guild0/types` is unused too; same rule with the bot.
- Package names (NHI-003, 2026-07-07): rename `web` to `@guild0/web` and
  give the bot `@guild0/bot`, when the bot package exists.
- Upgrade cadence (NHI-006, 2026-07-07): decide after the first
  deployment, when a running service makes upgrades riskier.

## If time runs short

Cut in this order: the Later list; `chore/remove-db-push` and
`chore/env-cleanup` (do them by hand: never run `db:push`, ignore the
extra variables); `test/db-integration` (test sync by hand against the
local container); `fix/oauth-error-route` (failures still show Better
Auth's page). Never cut `chore/local-postgres` or the authorization check
in `feat/guild-page`.
