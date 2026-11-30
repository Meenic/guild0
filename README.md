# Guild0

A Discord bot and web dashboard that anyone can add to their server.

## Status

Early and not deployed. The dashboard runs: Discord sign-in and a list of
your servers from the database. The bot is not built yet. The first
milestone is a bot that syncs the servers it joins and a welcome message
you set from the dashboard; see the [roadmap](docs/ROADMAP.md).

## Start

Node 22+ and pnpm 11.1.1.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev:web
```

The dashboard is on http://localhost:3000. Fill in `.env.local` first;
[DEVELOPMENT.md](docs/DEVELOPMENT.md) explains each variable and the
Discord app setup.

## Docs

- [Development](docs/DEVELOPMENT.md): setup, scripts, structure, tests, CI.
- [Architecture](docs/ARCHITECTURE.md): the target design and decisions.
- [Roadmap](docs/ROADMAP.md): what comes next.
- [Auth](docs/features/auth.md) and [database](docs/features/database.md).

## License

MIT
