# Architecture

The target design for Guild0 and the decisions behind it. Nothing here
describes current behavior: what is built today is in
[DEVELOPMENT.md](./DEVELOPMENT.md) and [features/](./features/). When an
item below lands, its description moves there in the same commit.

## Goal

A public Discord bot and dashboard that anyone can add to their server
(decision 3). The first milestone: the bot joins a server, the server is
synced into the database, the dashboard shows it, and one setting, the
welcome message, works end to end.

## Principles

- **One database, two writers with separate jobs.** The bot writes
  Discord state; the dashboard writes settings. Each reads what the other
  wrote.
- **Discord is the source of truth for Discord state.** The database is a
  synced copy for the dashboard, not a second authority.
- **Authorization next to the data.** Every dashboard read and write
  checks the session user's access to that guild in server code.
- **Each runtime gets only its own secrets.** The bot token never reaches
  the web app; OAuth secrets never reach the bot.

## Components

```txt
Discord gateway ──events──▶ apps/bot ──guild state──▶ Postgres ◀──settings── apps/web ◀──OAuth── Discord
                               ▲                         │                      ▲
                               └──────settings───────────┴──guilds, roles──────┘
```

**Bot (`apps/bot`, planned).** A long-running Node process on the
Discord gateway. It upserts a `guild` row when it joins a server or the
server changes, marks it inactive when it leaves, and acts on settings it
reads from `guild_setting` (first: post the welcome message on
`GUILD_MEMBER_ADD`). Guild sync needs only the non-privileged `Guilds`
intent. Member joins need the privileged Server Members intent, which the
owner switches on in the Developer Portal (see the roadmap item). The bot
handles Discord's rate limits and follows its Developer Policy; the rules
go into `docs/features/discord.md` when the bot starts.

**Dashboard (`apps/web`).** Signs users in with Discord OAuth (scopes
`identify`, `email`, `guilds`). On sign-in or visit, it reads the user's
guild list and permissions from Discord and keeps `guild_member` rows
for the guilds where the bot is active, with a dashboard role derived
from those permissions (owner, or Manage Server, can change settings).
Guild pages and settings mutations check that row on every request.

**Database (`packages/db`).** One Postgres schema shared by both apps
through `@guild0/db`, changed only by numbered Drizzle migrations.
Postgres 18 in Docker for development, Neon in deployment (decision 4),
over node-postgres (decision 5).

## Decisions

1. **CI** (2026-07-10): GitHub Actions, because the repository is on
   GitHub. One job runs `pnpm check` with placeholder env values and no
   secrets. (2026-11-30) Also runs on every push to `main`, since we push
   there directly (decision 6). Secrets enter CI only when a test needs a
   real external service.
2. **Tests** (2026-08-07): Vitest, scoped to `apps/web`, where every
   tested seam lived. A package gets its own setup when it has code worth
   testing on its own; `test/db-integration` runs against a throwaway
   Postgres container, never Neon.
3. **Product** (2026-11-30): Guild0 is a public bot plus dashboard that
   anyone can add, not a bot for one server. So the data model is
   multi-guild from the start, every query is scoped by guild and user,
   and Discord's rules for public apps (verification, privileged intents)
   apply.
4. **Databases** (2026-11-30): Postgres 18 in Docker for development, via
   `compose.yml`; Neon when deployed. A local database is free to reset
   and keeps development off the deployed data. Postgres 19.0 shipped on
   2026-11-19 and Neon supports 14 to 19, but Neon creates new projects on
   18, so development matches that. From 18 on, the official image keeps
   its data under `/var/lib/postgresql`, not `/var/lib/postgresql/data`,
   and the volume mounts there.
5. **Driver** (2026-11-30): node-postgres (`pg`) through
   `drizzle-orm/node-postgres`, replacing the Neon HTTP driver. Neon's
   HTTP driver cannot run interactive transactions
   (`db.transaction(async (tx) => …)`), which bot sync and settings writes
   need, and Neon recommends `pg` for long-running servers (the bot) and
   for Vercel Fluid compute. The same driver then talks to the local
   container and to Neon. Migrations use Neon's direct URL (host without
   `-pooler`); the apps may use the pooled one.
6. **Git flow** (2026-11-30): while nothing is deployed, one commit per
   roadmap item straight to `main`, no pull requests. CI reports after
   each push, so `pnpm check` before pushing is the gate, and required
   status checks stay off (GitHub would reject direct pushes until checks
   pass). This ends with the first deployment: from then on, a branch and
   a pull request per item, and required checks can go on.
