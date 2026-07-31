# Bugs Found

## Current status (verified 2026-07-31)

- Open: BUG-001 only.
- Resolved history: BUG-002 remains below for traceability and is not an open issue.

## Findings

- BUG-001 (open): `apps/web/src/components/auth/login-button.tsx` sets `loading` to `true` before `authClient.signIn.social(...)` and never resets it or reports an error if sign-in fails. Repro: block the auth request or force the Better Auth client call to reject, then click "Continue with Discord"; the button remains disabled on "Redirecting...".
- BUG-002: `apps/web/src/lib/discord-api.ts` `avatarUrl` computed `BigInt(user.id)`, so malformed/non-numeric ids threw before a fallback avatar URL could be returned. Repro before DED-001: call `avatarUrl({ id: "not-a-snowflake", avatar: null })`. Status: resolved by removing the unreferenced helper in DED-001.

## Current repository concern

- The tracked initial migration creates `account.updated_at` as non-null without a database default, while `packages/db/src/schema/auth.ts` currently declares `defaultNow()`. This is confirmed schema/migration drift, not a reproduced application failure; resolve it through the normal migration process when database-change work is authorized.

## Round 2

- No new bugs were found while re-reading all application/package source and working the Round 2 cleanup checklist. No bug-like behavior was silently changed.
- BUG-001 remains open with the repro above; fixing and proving the client failure path needs component-level test coverage not introduced in this cleanup pass.
- BUG-002 remains resolved from round 1.
