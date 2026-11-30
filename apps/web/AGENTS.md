<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Dashboard rules

The repository rules are in the root `AGENTS.md`; these add the
dashboard's own.

- Server code does auth, authorization and database access; client
  components hold interaction state only. Never mix both in one file.
- Authorization is checked next to the data, in a server module, on every
  read and mutation: scope each query to the session user (see
  `src/lib/data/guild-data.ts`). `proxy.ts` and layouts are not a
  security boundary; Server Actions are reachable directly.
- Route params, search params and form input are untrusted: validate the
  shape, then check the user may see or change that guild.
- Nothing user-specific goes into a cache that outlives the request.
- The React Compiler is on (`reactCompiler: true`): write plain functions
  and skip `useMemo` / `useCallback` unless a library or a measured
  problem needs them.
- `NEXT_PUBLIC_` variables are inlined into the browser bundle at build
  time: never a secret, never something that changes at runtime.
