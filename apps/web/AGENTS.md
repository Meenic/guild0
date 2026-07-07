<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# AI Agent Development Guidelines

A global source of truth for AI agents working on modern Next.js projects.

Before changing framework behavior, routing, caching, auth, forms, Server Components, or build config, read the relevant official docs for the installed version. Next.js ships version-matched docs inside `node_modules/next/dist/docs/`, and the official AI agent guidance recommends using those bundled docs instead of relying on stale training data. ([Next.js][1])

## Before You Touch Code

Look at how this repo already solved something similar — existing patterns here outrank anything below. For anything non-trivial, a two-line plan before you start editing catches a boundary mistake (server vs. client, cached vs. not) a lot cheaper than catching it after.

## Mental Model

Two runtimes, two jobs — reach for whichever one matches what you're actually doing:

```
Server   auth, authorization, database reads/writes, route gates,
         safe DTOs, trusted business logic, redirects / not-found

Client   input state, local interaction state, optimistic UI,
         browser APIs, event handlers, menus / dialogs / drawers
```

Most App Router bugs come from blurring this line — a "client" component doing an ownership check, or a "server" component holding open interaction state. If you're unsure which side something belongs on: needs a secret or a database → server; needs `useState` or a browser event → client.

## Structure

Feature-first is a reasonable default for new domain code, not a requirement:

```
src/features/<feature>/
  server/   trusted server code, repositories, services, schemas
  client/   hooks, providers, client-side coordination
  ui/       presentational components
  shared/   types and constants safe on both sides
```

Match whatever's already here before introducing a new shape — consistency with the neighboring code beats a theoretically cleaner layout. The one hard boundary: don't mix server-only and client-only responsibility in a single file. A component that queries the database _and_ owns a dialog's open state is a sign to split it, not a style choice.

## Data Access & Authorization

This is the one area worth being genuinely strict about, and Next.js's own track record is the argument, not taste. A 2025 middleware vulnerability let a single spoofed header skip every check that lived only in middleware, across years of releases. The 2026 CVEs since then — a segment-prefetch bypass, a route-parameter-injection bypass, one fix that needed a follow-up patch — are the same lesson recurring: anything running at the network edge is not a security boundary by itself. It's part of why `middleware.ts` was renamed `proxy.ts` — the new name is a hint about what the file is _for_. ([Next.js][2], [Next.js][3])

`proxy.ts` is for cheap, edge-level routing: redirect a logged-out user, refresh a session cookie, block auth pages for someone already signed in. It is not where the real decision — is this user allowed to see or change this data — gets made. That decision belongs immediately next to the data itself, in a server-only module:

```ts
import "server-only";

export async function getResourceRouteData(resourceId: string) {
  const user = await getCurrentUser();
  if (!user) return null;
  return repository.getOwned(resourceId, user.id); // scoped by owner, not by trust
}
```

Route params, search params, and anything else arriving from the client are input, not facts — validate the shape, then check ownership against the current user, every time, even on a route `proxy.ts` already let through. The same applies to layouts: they persist across navigations within a segment and are for shared chrome, not resource-specific auth checks — put those in the page or a route gate instead, where they're guaranteed to run.

## Rendering & Caching

Push data fetching down to where it's needed, and wrap only the dynamic part in `<Suspense>` — a static shell that renders immediately with one small loading section inside it beats a single full-page skeleton almost every time.

Cache Components (`cacheComponents: true` in `next.config`, still beta) flip the caching default: nothing is cached unless something explicitly opts in with `use cache`. If that flag is on here, that's good for safety — private data stays dynamic unless someone deliberately caches it. If it's off, this project is on the older implicit-fetch-caching model instead — worth checking `next.config` before assuming which one you're in. ([Next.js][4])

Either way: no persistent cache for anything tied to a specific user — permissions, sessions, personal data. `Cache-Control: private, no-store` on API responses and request-scoped `cache()` for de-duping within one render are both fine; a cache that outlives the request for anything user-specific isn't.

## Mutations

Server Actions suit form-shaped mutations; Route Handlers suit everything else — webhooks, streaming, non-form clients. ([Next.js][5]) Either way, the server re-validates input and re-checks the user on every call. A Server Action rendered only on an authenticated page is still directly reachable, so "the page already checked" isn't true from where the server sits.

For anything destructive: confirm in the UI, scope the mutation to the current user rather than a client-supplied id, and return a generic not-found instead of distinguishing "missing" from "not yours" when that distinction would itself leak information.

## React 19 and the Compiler

React Compiler went stable in late 2025 and is mainstream at this point — if it's enabled here (`reactCompiler: true`), reach for a plain function before `useMemo` or `useCallback`. The compiler handles the common cases now; manual memoization is the exception, worth it when a memoized child genuinely needs a stable prop, a library demands referential stability, or profiling shows a real problem — not by default. ([React][6])

Refs are for values that shouldn't trigger a re-render. Don't read or write `ref.current` during render itself (initialization aside) — if the UI needs to reflect a change, that's what state is for.

## Environment & Secrets

`.env*` stays out of git; `.env.example` documents what's needed without the actual values. Only variables prefixed `NEXT_PUBLIC_` reach the browser, and they're inlined at build time — nothing that needs to change at runtime or stay private should carry that prefix. A shared env/config module beats scattering `process.env.X` through application code; tooling configs and scripts are the reasonable exception. ([Next.js][7])

## Staying Current

The warning at the top of this file isn't boilerplate. In the last year alone: an unauthenticated RCE in React's Server Component deserialization, more than one middleware/proxy authorization bypass, a route-parameter-injection bypass. None of that is exotic — it's the ordinary cost of a framework that moves this fast. If this project is more than a couple of minor versions behind, that's worth flagging rather than working around.

When a framework API surprises you, check for an official codemod before hand-migrating — Next.js ships them for exactly this kind of change, including the middleware-to-proxy rename (`npx @next/codemod`), and they handle edge cases a manual find-and-replace won't.

## Before You're Done

```sh
bun run lint
bun run typecheck
bun run build
bun run check
```

(or whatever `package.json` actually defines here — check if these don't exist). Smoke-test what you touched, including the unhappy path: an unauthenticated or wrong-owner request to anything you changed, not just the happy one.

## The Short Version

None of the above is a wall. It's context, so you're not guessing at decisions this project already made on purpose — where things live, what's authorized where, what's safe to cache. Where this file and the actual code disagree, the code wins; update this file rather than argue with it. Where you're genuinely unsure and the stakes are real — auth, data exposure, a migration touching many files — say so instead of picking a direction silently.

[1]: https://nextjs.org/docs/app/guides/ai-agents "Guides: AI Coding Agents | Next.js"
[2]: https://nextjs.org/docs/app/guides/data-security "Guides: Data Security | Next.js"
[3]: https://nextjs.org/docs/messages/middleware-to-proxy "Renaming Middleware to Proxy | Next.js"
[4]: https://nextjs.org/docs/app/getting-started/cache-components "Getting Started: Cache Components | Next.js"
[5]: https://nextjs.org/docs/app/guides/forms "Guides: Forms | Next.js"
[6]: https://react.dev/learn/react-compiler "React Compiler – React"
[7]: https://nextjs.org/docs/app/guides/environment-variables "Guides: Environment Variables | Next.js"
