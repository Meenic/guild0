# Guild0

Guild0 is an early-stage monorepo for a Discord dashboard and a planned Discord bot. The current implementation is a small Next.js application with Discord sign-in and a session-protected list of guild memberships already stored in the database; it is not production-ready.

## Project Status

The dashboard, authentication, shared UI, database schema, and one initial migration exist. The bot workspace is planning-only: it has no `package.json`, runtime, or synchronization implementation. See [PROJECT_STATE.md](PROJECT_STATE.md) for the verified current baseline, open risks, and next planning task.

## Workspaces

| Workspace | Purpose |
| --- | --- |
| `apps/web` | Next.js dashboard application |
| `apps/bot` | Planned Discord bot application |
| `packages/auth` | Better Auth configuration and client helpers |
| `packages/db` | Drizzle ORM schema, database client, and migrations |
| `packages/types` | Shared TypeScript data shapes |
| `packages/ui` | Shared Tailwind CSS and shadcn/ui-based components |
| `packages/validations` | Shared Zod validation schemas |
| `packages/tsconfig` | Shared TypeScript configuration |

## Stack

- **Runtime**: Node.js 22+
- **Package manager**: pnpm 11.1.1 (pinned in `package.json`)
- **Monorepo**: pnpm workspaces and Turborepo
- **Web**: Next.js 16, React 19, Tailwind CSS v4
- **Auth**: Better Auth with Discord OAuth
- **Database**: Drizzle ORM with Neon/PostgreSQL
- **Formatting and linting**: Biome

## Setup

Install dependencies from the repository root:

```bash
pnpm install
```

The repository declares `pnpm@11.1.1` in `package.json`. If pnpm is not already available, use Corepack once to activate the pinned version (`corepack enable` followed by `corepack prepare pnpm@11.1.1 --activate`); afterward, use plain `pnpm` commands. Root commands and Turbo child tasks must resolve the same version.

Create the web environment file:

```bash
cp apps/web/.env.example apps/web/.env.local
```

If you are working on the bot workspace, create the bot environment file:

```bash
cp apps/bot/.env.example apps/bot/.env.local
```

For the implemented web app, provide `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `DATABASE_URL`; the tracked local source reads these values directly. The example also includes Better Auth URL/secret settings, but their consumption is not directly visible in local source. Do not treat `DISCORD_BOT_TOKEN` as a current web-runtime requirement: it appears in the web example and Turbo inputs, but no tracked web source reads it.

Create the database tooling environment file when running Drizzle commands:

```bash
cp packages/db/.env.example packages/db/.env.local
```

Use the same local database URL as the app during local development, or a dedicated migration/admin URL for shared environments.

## Development

Run all currently defined development tasks (at present, the web app):

```bash
pnpm dev
```

Start only the web dashboard:

```bash
pnpm dev:web
```

The web app reads `.env*` files from `apps/web`. Drizzle Kit reads database tooling values from `packages/db/.env.local` or `packages/db/.env`.

## Production

Build the web dashboard from the repository root:

```bash
pnpm build:web
```

Start the built Next.js server:

```bash
pnpm start:web
```

In production, set secrets in the deployment platform instead of committing `.env` files. The tracked source directly reads `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `DATABASE_URL`. `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_URL` are included in the example and Turbo inputs, but their consumption is not directly visible in local source. `DISCORD_BOT_TOKEN` is not currently read by web source.

Run database migrations as a separate release step:

```bash
pnpm db:migrate
```

## Quality Checks

Run the repository's aggregate check:

```bash
pnpm check
```

Pull-request CI installs the pinned pnpm toolchain and invokes the same root `pnpm check` script.

Run type checks:

```bash
pnpm check-types
```

Run linting:

```bash
pnpm lint
```

Check formatting without writing:

```bash
pnpm format:check
```

Format files in place:

```bash
pnpm format
```

No test suite is currently defined in this repository.

## Database

Database commands live in `packages/db`:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:studio
```

## Environment Variables

Environment examples are scoped to the runtime that owns them:

- `apps/web/.env.example`
- `apps/bot/.env.example`
- `packages/db/.env.example`

Keep real `.env*` files out of git. Application secrets should live with the app that runs them, while shared packages should define the variables they require and receive them from the consuming app or deployment runtime.

### Shared vs isolated variables

| Variable | Owner | Sharing guidance |
| --- | --- | --- |
| `DATABASE_URL` | Web, bot, DB tooling | Shared service, but prefer separate credentials per app/environment when possible |
| `DISCORD_BOT_TOKEN` | Planned bot runtime | Server-only; it is not read by current web source despite appearing in the web example and Turbo task inputs |
| `DISCORD_CLIENT_ID` | Web auth | May be public-ish metadata, but keep in server env unless needed client-side |
| `DISCORD_CLIENT_SECRET` | Web auth | Web server only |
| `BETTER_AUTH_SECRET` | Auth integration (consumption not directly visible) | Treat as server-only and high entropy; the tracked example requires at least 32 characters |
| `BETTER_AUTH_URL` | Auth integration (consumption not directly visible) | Per-environment base URL |
| `NEXT_PUBLIC_URL` | Declared public app setting (not referenced by tracked source) | A `NEXT_PUBLIC_` value is public when referenced by client code; no tracked source reference exists |

### Environment tiers

| Tier | Files/source | Notes |
| --- | --- | --- |
| Local | `apps/web/.env.local`, `packages/db/.env.local`, future `apps/bot/.env.local` | Developer-specific and gitignored |
| Test | `.env.test` where needed | Commit safe non-secret defaults; keep `.env.test.local` ignored |
| Staging | Deployment platform secrets | Use staging Discord OAuth redirect URLs and staging database credentials |
| Production | Deployment platform secrets | Use production OAuth redirect URLs, production database credentials, and rotated secrets |

## License

MIT
