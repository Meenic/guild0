# Bugs Found

- BUG-001: `apps/web/src/components/auth/login-button.tsx` sets `loading` to `true` before `authClient.signIn.social(...)` and never resets it or reports an error if sign-in fails. Repro: block the auth request or force the Better Auth client call to reject, then click "Continue with Discord"; the button remains disabled on "Redirecting...".
- BUG-002: `apps/web/src/lib/discord-api.ts` `avatarUrl` computed `BigInt(user.id)`, so malformed/non-numeric ids threw before a fallback avatar URL could be returned. Repro before DED-001: call `avatarUrl({ id: "not-a-snowflake", avatar: null })`. Status: resolved by removing the unreferenced helper in DED-001.

## Round 2

- No new bugs were found while re-reading all application/package source and working the Round 2 cleanup checklist. No bug-like behavior was silently changed.
- BUG-001 remains open with the repro above; fixing and proving the client failure path needs component-level test coverage not introduced in this cleanup pass.
- BUG-002 remains resolved from round 1.
