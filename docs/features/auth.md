# Auth

Current behavior of Discord sign-in and sessions: Better Auth 1.6.11 in
`@guild0/auth`, used by `apps/web`. Known gaps are listed at the end.

## Files

| File | What it holds |
|---|---|
| `packages/auth/src/index.ts` | `auth` (the Better Auth server config) and a re-export of `toNextJsHandler`. |
| `packages/auth/src/client.ts` | `authClient` for React (`better-auth/react`), default options. |
| `apps/web/src/app/api/auth/[...all]/route.ts` | Mounts Better Auth's `GET` and `POST` handlers. |
| `apps/web/src/lib/auth/session.ts` | `getSession()` and `requireSession()`. |
| `apps/web/src/components/auth/login-button.tsx` | The "Continue with Discord" button and its error state. |
| `packages/db/src/schema/auth.ts` | The `user`, `session`, `account` and `verification` tables. |

## Configuration

- Storage: `drizzleAdapter(db, { provider: "pg" })` on the shared
  `@guild0/db` client.
- Discord is the only provider, with scopes `identify`, `email` and
  `guilds`. `mapProfileToUser` stores the Discord id in `discordId` (an
  extra `user` column, unique, not settable from input), falls back to
  `<discord id>@discord.placeholder.local` when Discord returns no email,
  and uses Discord's avatar as `image`. `overrideUserInfoOnSignIn`
  refreshes those fields on every sign-in.
- `nextCookies()` writes the cookies of `auth.api` calls made from server
  code (Server Actions, route handlers) through `next/headers`.
- A `user.create.after` hook logs `[auth] new user <discord id> created`.
  Its text promises a guild sync that does not exist yet
  (`feat/guild-membership-sync`).
- `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` are read by our code,
  which throws at import when either is missing. `BETTER_AUTH_SECRET` and
  `BETTER_AUTH_URL` are read by Better Auth itself; see
  [DEVELOPMENT.md](../DEVELOPMENT.md#environment-variables).

## Sessions and the `/guilds` gate

`getSession()` calls `auth.api.getSession` with the request headers.
`requireSession()` redirects to `/login` when there is no session; the
`/guilds` page calls it first, then `getUserGuildList(session.user.id)`,
which reads only that user's `guild_member` rows. There is no
`proxy.ts`, and no role check yet: roles are stored and shown, not
enforced.

## Sign-in errors

`LoginButton` calls `authClient.signIn.social({ provider: "discord",
callbackURL: "/guilds" })`. Before the redirect to Discord, two failures
are handled (fixed on 2026-08-07, covered by four MSW tests):

- a network failure rejects (the client does not catch it by default):
  the button resets and shows a generic message;
- a server error resolves as `{ data: null, error }`: the button resets
  and shows `error.message`, or the generic message if there is none.

After the redirect, failures (token exchange, profile fetch, account
linking, session creation) go to Better Auth's error URL. We pass no
`errorCallbackURL` and set no `onAPIError.errorURL`, so that is Better
Auth's own `/api/auth/error` page, and no Guild0 page reads the `error`
parameter. `errorCallbackURL` on `signIn.social` takes precedence over
`onAPIError.errorURL`. `fix/oauth-error-route` sends these to `/login`.

## Known gaps

- Post-redirect sign-in failures show Better Auth's page (above).
- Users without a Discord email get a placeholder address in `email`.
- `@guild0/auth` has no tests of its own; the web tests mock it.
