# Bugs Found

- BUG-001: `apps/web/src/components/auth/login-button.tsx` sets `loading` to `true` before `authClient.signIn.social(...)` and never resets it or reports an error if sign-in fails. Repro: block the auth request or force the Better Auth client call to reject, then click "Continue with Discord"; the button remains disabled on "Redirecting...".
- BUG-002: `apps/web/src/lib/discord-api.ts` `avatarUrl` computes `BigInt(user.id)`, so malformed/non-numeric ids throw before a fallback avatar URL can be returned. Repro: call `avatarUrl({ id: "not-a-snowflake", avatar: null })`.
