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

Use Node 22+ and the pnpm version pinned in the root `package.json`.

```sh
pnpm install
pnpm dev:web
pnpm format:check
pnpm lint
pnpm check-types
pnpm build
```

Root commands and Turbo child tasks must resolve the same version. If they differ, report the environment mismatch rather than changing project tooling during unrelated work. Corepack may be used once to activate the pinned version when pnpm is not already available.

## Placement

- App routes and route handlers live under `apps/web/src/app`.
- Web-only components and hooks live under `apps/web/src/components` and `apps/web/src/hooks`.
- Shared UI components, hooks, styling, and utilities live under `packages/ui/src`.
- Database tables and relations live under `packages/db/src/schema`; migrations stay in `packages/db/src/migrations`.
- Shared Discord data shapes live in `packages/types`; shared input schemas live in `packages/validations`.
- Keep real `.env*` files out of git. Update `.env.example` files when required env changes.
