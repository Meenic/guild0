# Needs Human Input

- NHI-001: Decide whether `packages/validations` should stay as a planned shared API or be removed until real settings/member-role flows consume it. Recommendation: keep it only if those flows are imminent; otherwise remove it in a follow-up that can account for public package API churn.
- NHI-002: Decide CI provider and secret strategy before adding workflows. Recommendation: add GitHub Actions once the required build env values can be provided as safe test placeholders or repository secrets.
- NHI-003: Decide whether app workspaces should be renamed to scoped packages such as `@guild0/web` before the bot package exists. Recommendation: defer until the bot workspace gets a real `package.json`.
- NHI-004: Decide logging policy and destination before replacing raw server logs. Recommendation: keep simple server logs for now, then add a small logger wrapper when an observability target exists.
