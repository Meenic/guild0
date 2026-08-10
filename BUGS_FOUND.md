# Bugs Found

## Current status (verified 2026-08-07)

- Open: none.
- Resolved history: BUG-001 and BUG-002 remain below for traceability and are not open issues.

## Findings

- BUG-001: `apps/web/src/components/auth/login-button.tsx` set `loading` to `true` before `authClient.signIn.social(...)` and never reset it or reported an error if sign-in failed. Source tracing verified that `signIn.social` rejects for a network-level fetch failure because `catchAllError` is not enabled by the default client configuration, while a normal server-side auth failure resolves as `{ data: null, error: { ... } }` under `@better-fetch/fetch`'s `throw: false` default. Status: resolved by handling both pre-redirect failure paths, restoring the button, and rendering either a structurally narrowed server message or a generic fallback. Four MSW-based tests in `apps/web/src/components/auth/login-button.test.tsx` cover network rejection, resolved errors with and without messages, and a non-redirecting successful response.
- BUG-002: `apps/web/src/lib/discord-api.ts` `avatarUrl` computed `BigInt(user.id)`, so malformed/non-numeric ids threw before a fallback avatar URL could be returned. Repro before DED-001: call `avatarUrl({ id: "not-a-snowflake", avatar: null })`. Status: resolved by removing the unreferenced helper in DED-001.

## Current repository concern

- The tracked initial migration creates `account.updated_at` as non-null without a database default, while `packages/db/src/schema/auth.ts` currently declares `defaultNow()`. This is confirmed schema/migration drift, not a reproduced application failure; resolve it through the normal migration process when database-change work is authorized.

## Round 2

- No new bugs were found while re-reading all application/package source and working the Round 2 cleanup checklist. No bug-like behavior was silently changed.
- BUG-001 remains open with the repro above; fixing and proving the client failure path needs component-level test coverage not introduced in this cleanup pass.
- BUG-002 remains resolved from round 1.
