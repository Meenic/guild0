# Database

Current behavior of `@guild0/db`: Drizzle ORM 0.45 on Postgres, over
Neon's HTTP driver today (node-postgres is planned, decision 5). Known
gaps are listed at the end.

## Files

| File | What it holds |
|---|---|
| `packages/db/src/index.ts` | `db`: `drizzle(DATABASE_URL, { schema })` from `drizzle-orm/neon-http`; throws at import without `DATABASE_URL`. |
| `packages/db/src/schema/auth.ts` | Better Auth's `user`, `session`, `account`, `verification`, plus `user.discord_id`. |
| `packages/db/src/schema/guild.ts` | `guild`. |
| `packages/db/src/schema/guild-member.ts` | `guild_member` and the `dashboard_role` enum. |
| `packages/db/src/schema/guild-setting.ts` | `guild_setting`. |
| `packages/db/src/migrations/` | `0000_fixed_maestro.sql` and Drizzle Kit's `meta/` snapshot and journal. |
| `packages/db/drizzle.config.ts` | Drizzle Kit config; loads `.env.local`, then `.env`. |

The package exports `db` (`@guild0/db`) and the tables, relations and
row types (`@guild0/db/schema`).

## Tables

- `guild`: one row per Discord server, keyed by its snowflake id (`text`).
  `name`, `icon`, `owner_id`, `bot_joined_at`, `member_count`,
  `is_active` (default true), timestamps. Nothing writes it yet; the bot
  will.
- `guild_member`: which dashboard user may see which guild. Key
  `(user_id, guild_id)`, both cascading on delete; `role` is
  `dashboard_role` (`OWNER`, `ADMIN`, `MODERATOR`, `VIEWER`, default
  `VIEWER`); `joined_at`, `last_seen_at`. Nothing writes it yet.
- `guild_setting`: one row per guild, cascading on delete: `prefix`
  (default `!`), `log_channel_id`, `welcome_channel_id`,
  `welcome_message`, `auto_role_id`, `moderation_enabled`, `features`
  (`jsonb`, default `{}`), `updated_at`.
- The auth tables follow Better Auth's schema; see
  [auth.md](./auth.md).

The guild tables use `timestamp with time zone`; the auth tables use
`timestamp` without one.

## Queries

The only query today is `getUserGuildList(userId)` in
`apps/web/src/lib/data/guild-data.ts`: `guild_member` rows for one user,
with their `guild`, through Drizzle's relational query API.

## Adding a migration

1. Change the tables in `packages/db/src/schema/` and export new ones from
   `index.ts`.
2. `pnpm db:generate` writes the next numbered SQL file and updates
   `meta/`. It reads the schema and the last snapshot only; the config
   still needs some `DATABASE_URL` set.
3. Read the SQL. Commit the schema change and the migration together.
4. Apply it to a local database with `pnpm db:migrate`. A deployed
   database is migrated as a separate release step, with the owner's
   go-ahead.

Never edit a migration that has been applied anywhere; fix forward with a
new one. Never use `drizzle-kit push`.

## Known gaps

- Neon's HTTP driver cannot run interactive transactions, so nothing can
  use `db.transaction(async (tx) => …)` yet (decision 5).
- No local database; the env files point at Neon (`chore/local-postgres`).
- No database tests (`test/db-integration`).
- `account.updated_at` and `session.updated_at` are `NOT NULL` with no
  database default, in the schema and in migration `0000` alike
  (`drizzle-kit generate` reported no changes on 2026-11-30; an older
  note called this drift). Inserts through Drizzle still work: `$onUpdate`
  also fills the column on insert when there is no default. A raw SQL
  insert must set it.
- No backups, restore or rollback procedure; due before the first
  deployment.
