# Milestone 3.5 and 4 · verification on 2026-12-14

Base feat/browser-extension at 1fd7d4641b4d17deb7c099a94ce59ce397612885. Files in assets/pixel-art and docs/art match 0c762087a532f13d49a146af1b3cd24327a4bc49. The handoff includes 13 animations and 28 approved production assets. No generated replacement art. Offline remains a separate fallback state.

|Check|Local result|
|---|---|
|Frozen install, lint, TypeScript strict, pnpm assets --strict|Passed|
|Art team Python validator|28 passed, 0 failed|
|Unit and collector tests|20 passed|
|Next and Chromium MV3 production builds|Both passed|
|Production Playwright HQ|12 passed, including 360, 768 and 1280 layouts, Inspector, all mapped states, one-shot playback, idle blink, reduced motion and no-cloud paths|
|Production Chromium harness|6 passed, including all popup and companion poses, permission defaults, pause, export, worker and browser restart|
|Local Supabase integration|22 checks passed using three disposable fixture accounts, email authentication, the actual Next gateway, PostgREST, Postgres 17 and RLS|
|Fresh local migration replay|All three migrations applied. No remaining fixture users or usage rows|

The isolated integration suite exercises access boundaries, auth, device revocation, idempotent retries, simultaneous uploads, metrics, suspicious data, opt-in visibility, separate card consent, search, ties, filters, time periods, retention, removal, offline retry and deletion. Database fixtures are expressly approved only for test rendering and removed in cleanup. No public accounts or ranking data were created on a hosted service.

The [live gate](LIVE_VERIFICATION.md) is pending for all providers. No automated prompts were sent. Headless positive adapter tests use temporary host grants on synthetic pages. Native consent prompts need manual verification. External GitHub/Google logins, email delivery and hosted infrastructure remain untested. See the [setup and limitations](HALL.md).
