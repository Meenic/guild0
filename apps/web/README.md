# Guild0 Web

The Guild0 web app is the Discord dashboard for authentication, guild selection, and future server management features.

## Status

The app is in early development. It has the initial Next.js App Router structure, Better Auth route handler, Discord login, a protected guild list, and shared UI integration. Product dashboard routes are still being built.

## Stack

- **Framework**: Next.js 16 App Router
- **UI**: React 19, Tailwind CSS v4, shared `@guild0/ui`
- **Auth**: Better Auth with Discord OAuth
- **Database access**: Shared `@guild0/db`

## Environment

Create a developer-specific local environment file from the example:

```bash
cp apps/web/.env.example apps/web/.env.local
```

Required values:

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Better Auth secret setting; its consumption is not directly visible in local source |
| `BETTER_AUTH_URL` | Better Auth base-URL setting; its consumption is not directly visible in local source |
| `DISCORD_CLIENT_ID` | Discord OAuth application client ID |
| `DISCORD_CLIENT_SECRET` | Discord OAuth application client secret |
| `DISCORD_BOT_TOKEN` | Present in the tracked example, but not read by current web source; reserve for a future server-side bot/API integration |
| `DATABASE_URL` | PostgreSQL/Neon connection string |
| `NEXT_PUBLIC_URL` | Declared public app URL; not referenced by tracked source |

`NEXT_PUBLIC_URL` would be bundled into browser code when referenced by client code; no tracked source reference exists. Keep secrets unprefixed and server-only. The tracked source directly reads `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `DATABASE_URL`. Do not add a bot token to a web deployment unless a future server-side integration actually requires it.

For local Discord OAuth development, configure the Discord Developer Portal redirect URL to:

```text
http://localhost:3000/api/auth/callback/discord
```

## Development

Run from the repository root:

```bash
corepack pnpm dev:web
```

Run from this directory:

```bash
corepack pnpm dev
```

The app runs on port `3000`.

## Scripts

```bash
corepack pnpm build:web
corepack pnpm start:web
corepack pnpm --filter web check-types
corepack pnpm --filter web lint
corepack pnpm --filter web format:check
corepack pnpm --filter web format
```

## Deployment

Set environment variables in the hosting provider for each environment instead of committing `.env` files. Use environment-specific values for:

| Environment | `BETTER_AUTH_URL` / `NEXT_PUBLIC_URL` |
| --- | --- |
| Local | `http://localhost:3000` |
| Staging | Staging dashboard URL |
| Production | Production dashboard URL |

Run `corepack pnpm build:web` during deployment and `corepack pnpm start:web` only for a Node server deployment. Platforms with native Next.js support may run their own optimized start command.

## Important Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/login` | Discord sign-in page |
| `/guilds` | Protected guild selection page |
| `/api/auth/[...all]` | Better Auth API handler |

## Next Steps

- Add guild detail and settings routes.
- Add guild-specific authorization checks before exposing management data.
- Add error and not-found boundaries.
- Add tests for auth, redirects, and protected routes.
