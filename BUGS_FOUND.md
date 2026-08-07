# Bugs Found

## Current status (verified 2026-08-07)

- Open: BUG-001 only.
- Resolved history: BUG-002 remains below for traceability and is not an open issue.

## Findings

- BUG-001 (open): `apps/web/src/components/auth/login-button.tsx` sets `loading` to `true` before `authClient.signIn.social(...)` and never resets it or reports an error if sign-in fails. Source tracing and a passing MSW-based test verify that `signIn.social` rejects only for a network-level fetch failure because `catchAllError` is not enabled by the default client configuration. A normal server-side auth failure instead resolves as `{ data: null, error: { ... } }` under `@better-fetch/fetch`'s `throw: false` default, and the component ignores that result entirely. This is a second, distinct failure path omitted by the original rejection-only repro and is likely more common in practice for OAuth denial or provider downtime than a raw network failure. Regression coverage now exists in `apps/web/src/components/auth/login-button.test.tsx`: two currently passing characterization tests cover the network rejection and resolved error response, and they pass because they document the existing bug, not because it is fixed.
- BUG-002: `apps/web/src/lib/discord-api.ts` `avatarUrl` computed `BigInt(user.id)`, so malformed/non-numeric ids threw before a fallback avatar URL could be returned. Repro before DED-001: call `avatarUrl({ id: "not-a-snowflake", avatar: null })`. Status: resolved by removing the unreferenced helper in DED-001.

## Current repository concern

- The tracked initial migration creates `account.updated_at` as non-null without a database default, while `packages/db/src/schema/auth.ts` currently declares `defaultNow()`. This is confirmed schema/migration drift, not a reproduced application failure; resolve it through the normal migration process when database-change work is authorized.

## Round 2

- No new bugs were found while re-reading all application/package source and working the Round 2 cleanup checklist. No bug-like behavior was silently changed.
- BUG-001 remains open with the repro above; fixing and proving the client failure path needs component-level test coverage not introduced in this cleanup pass.
- BUG-002 remains resolved from round 1.
