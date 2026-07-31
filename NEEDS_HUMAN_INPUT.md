# Needs Human Input

## Current status (verified 2026-07-31)

Open decisions are NHI-001 and NHI-003 through NHI-006. NHI-002 is resolved historical context and is retained below.

- NHI-001: Decide whether `packages/validations` should stay as a planned shared API or be removed until real settings/member-role flows consume it. Recommendation: keep it only if those flows are imminent; otherwise remove it in a follow-up that can account for public package API churn.
- NHI-002 (resolved): Decide CI provider and secret strategy before adding workflows. This was resolved in Round 2 by adding the tracked pull-request GitHub Actions workflow with safe build placeholders; revisit its secret strategy when CI adds external-service or integration coverage.
- NHI-003: Decide whether app workspaces should be renamed to scoped packages such as `@guild0/web` before the bot package exists. Recommendation: defer until the bot workspace gets a real `package.json`.
- NHI-004: Decide logging policy and destination before replacing raw server logs. Recommendation: keep simple server logs for now, then add a small logger wrapper when an observability target exists.
- NHI-005: Decide test framework and first coverage targets. Recommendation: add focused tests around env validation, auth/session boundaries, and data access once a runner is selected.
- NHI-006: Decide dependency upgrade cadence. Recommendation: run a separate upgrade pass for Next, React, Better Auth, TypeScript, Turbo, Biome, Tailwind, Radix/shadcn, and lucide with changelog review.

## Round 2

- NHI-002 is resolved for the current repository: the GitHub remote and absence of another provider justified a pull-request GitHub Actions workflow. Safe placeholders cover the current build, so no repository secrets are required; revisit secret strategy when integration tests or external services enter CI.
- NHI-001, NHI-003, and NHI-004 remain unchanged because Round 2 found no new evidence that removes the product/owner decision.
- NHI-005 remains deferred. The requested DB/auth coverage needs the test harness explicitly excluded from this cleanup pass.
- NHI-006 remains deferred. Major dependency upgrades were explicitly excluded from this cleanup pass.
- The goal also excluded a rate-limiter infrastructure decision. No rate-limiter item or implementation exists in the round-1 record or current repository, so Round 2 made no infrastructure decision or related change.
