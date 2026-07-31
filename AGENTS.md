# Guild0 Agent Notes

Guild0 is a pnpm/Turbo monorepo for a Discord dashboard and planned bot.

## Workspaces

- `apps/web`: Next.js dashboard app.
- `apps/bot`: planning-only bot workspace; no package or runtime yet.
- `packages/auth`: Better Auth server/client setup.
- `packages/db`: Drizzle schema, database client, and migrations.
- `packages/types`: shared TypeScript-only data shapes.
- `packages/ui`: shared Tailwind CSS and reusable UI components/hooks.
- `packages/validations`: shared Zod schemas.
- `packages/tsconfig`: shared TypeScript configs.

## Commands

Use Node 22+ and Corepack pnpm `10.33.4`.

```sh
corepack pnpm install
corepack pnpm dev:web
corepack pnpm format:check
corepack pnpm lint
corepack pnpm check-types
corepack pnpm build
```

On this Windows Codex machine, prepend `C:\nvm4w\nodejs` to `PATH` if `pnpm --version` resolves to the ambient Codex pnpm instead of `10.33.4`. Also verify nested Turbo task execution: as of 2026-07-31, `corepack pnpm check` can fail because the web task reports pnpm `11.1.1` even when the root Corepack command reports `10.33.4`; record the failure rather than changing project tooling during unrelated work.

## Placement

- App routes and route handlers live under `apps/web/src/app`.
- Web-only components and hooks live under `apps/web/src/components` and `apps/web/src/hooks`.
- Shared UI components, hooks, styling, and utilities live under `packages/ui/src`.
- Database tables and relations live under `packages/db/src/schema`; migrations stay in `packages/db/src/migrations`.
- Shared Discord data shapes live in `packages/types`; shared input schemas live in `packages/validations`.
- Keep real `.env*` files out of git. Update `.env.example` files when required env changes.
