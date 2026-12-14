# The Hall of Shame · local milestone 4

This is an opt-in extension to the existing local application. The default workspace has no cloud configuration. HQ, collector, extension and Sprite Lab still run independently. No live-provider verification or production ranking activation has taken place.

## Run locally

Use Node 24, pnpm 12.14.0, Docker and a trusted machine. The CLI can publish Docker ports on all interfaces. Use a host firewall or isolated network and never expose local development services or use real credentials. Use a dedicated local instance with no other application data. The local mail confirmation requirement is disabled for fixtures.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm build
npx -y supabase@3.6.0 start -x realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor,mailpit
pnpm hall:start
```

The CLI displays sensitive local keys. Do not publish its output. The launcher reads local CLI status into its child process only and requires the loopback API on port 54321. The server listens at http://127.0.0.1:3377. Open /profile, create a test account with an email and password, and select a unique lowercase handle. Use disposable local identities. Use /leaderboard, /u/your_handle and /api/card/your_handle.svg after opting in. A card requires independent consent. Open /achievements for the collection preview.

In another shell run `pnpm hall:test` only against this dedicated, empty local project. It requires the named tokencat-hall Docker container. Tests create temporary example.test identities, explicitly approve only those fixture IDs using local SQL, assert permission boundaries and delete them in a finally block. Screenshots in test-results/hall contain synthetic data. Never run this suite against staging or production. Stop HQ with Ctrl+C, then run `npx -y supabase@3.6.0 stop`. The normal server command `pnpm --filter @tokencat/web start -p 3377` needs no Supabase credentials.

## Sync and consent

1. Import a sanitized collector v1 snapshot or a browser export at /dashboard. The browser extension has no new permissions and no direct internet upload. It and the CLI use the existing JSON handoff, so only HQ authenticates. Import replaces the corresponding local source. Demo routes have no sync controls.
2. In Player, allow private sync, register the source device, and choose Upload agent or Upload browser explicitly. Never select someone else's device. A device slot represents a logical source under your account. Its UUID is not an authentication secret. A signed-in owner can select their own slots.
3. One pending absolute snapshot per account and HQ origin lives in local storage. Opening Player while signed in restores it. Offline and transient failures retry on reconnection or after 0.3, 5, 30 and 90 seconds while Player is open. No background uploads on closed pages. Discard a conflicting revision, reload and resend the latest snapshot. The server rejects revoked devices and stale revisions. Sign-out discards that account's pending copy. Clear other browsers separately.
4. The endpoint validates the user with Supabase Auth, validates strict schemas and derives totals and model IDs. The database serializes each account, checks the next revision and remembers the batch UUID and fingerprint. Replays with identical content return success without mutation. A changed replay fails. A batch replaces only the supplied device/source. Limits are 12 slots, 4 MB per request, 5,000 groups per batch and 40 ordinary owner requests per minute. Withdrawal, immediate privacy and device revocation remain available.
5. For overlapping user/day/provider rows a single whole row wins. Prefer non-suspicious and complete records, then higher recorded tokens, higher prompt count and stable device order. Disjoint dates/providers aggregate. This conservatively undercounts truly independent same-provider usage on the same day. Differently zoned imports and relabeled sources cannot be reconciled reliably. Only UTC is eligible. The device ledger preserves original local dates. Unknown fields remain null.
6. Server retention is 1–3650 days, default 30. Read-time filtering, write-time expiry and a daily 00:07 UTC pg_cron job enforce it. Batch fingerprints and revisions persist until revocation to prevent replay. Device revocation cascades its usage and keys. Withdrawal purges registered devices, uploads and ranking consent. Make private hides the sheet, card and rankings. Delete account removes the Auth user and cascading application records. Downloaded exports, other browsers' local saves, copied cards and backups require separate handling.

## Ranking contract

UTC calendar days, Monday weeks, calendar months and all retained days. Score ties share competition rank, with handle byte order for stable paging. Percentile is the fraction at or below the score. Movement equals previous rank minus current rank, using the preceding calendar period or cumulative through yesterday. Search operates after ranking. Ten results per page. Provider filters require provider disclosure. A dash means unavailable. Approximate figures do not reflect verified provider billing.

|Category|Source and calculation|
|---|---|
|Token Olympics|Agent input plus output, including subsets only once|
|Professional Yappers|Observed new browser prompts only|
|Corporate Subsidy Club|Supported agent API-equivalent estimate in micro-USD, displayed as dollars. Missing prices disqualify the total|
|Claude Cult|Claude Code recorded tokens|
|Codex Congregation|Codex CLI and Desktop recorded tokens. Unattributed Codex excluded|
|Anti-Newton Society|Antigravity agent tokens|
|Model Hoppers|Distinct allowlisted recorded agent model IDs|
|Touch Grass Society|Estimated focused browser seconds, descending. No inactivity inference|

Every new row defaults to unapproved. Clients cannot set approval. No automatic production promotion exists. Rows require separate operational review after [live verification](LIVE_VERIFICATION.md) and [collector diagnostics](COLLECTOR_DIAGNOSTICS.md). Unreviewed, incomplete, non-UTC, unsupported and suspicious selected groups cannot compete. Visible-token estimates stay private. Review flags cover daily thresholds including 5,000 prompts, 100 million agent tokens, 10 million estimated tokens and 86,400 focused seconds. These checks cannot prove authenticity. Do not offer prizes. Hold suspicious accounts for manual review using the suspended flag. Reports use fixed reasons and blocks filter authenticated views. Public pages remain accessible anonymously.

## Configuration checklist before any authorized staging work

- [ ] Review all three migrations in order on an isolated Supabase instance with pg_cron. Restrict Data API schemas to public. Keep the tc schema private. Run a clean database verification and inspect grants, expiry jobs and RLS. [Supabase RLS reference](https://supabase.com/docs/guides/database/postgres/row-level-security).
- [ ] Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY and TOKENCAT_SITE_URL in the server's secret manager. Use a public publishable or anon key for the second value. Keep the service credential exclusively on the server. Never put secrets in NEXT_PUBLIC variables, extension packages, URLs, logs or source control. Use HTTPS outside loopback.
- [ ] Configure email confirmation, email delivery and redirect allowlists. For [GitHub](https://supabase.com/docs/guides/auth/social-login/auth-github) and [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) register the exact callback shown by Supabase, normally the Auth origin followed by /auth/v1/callback. Configure provider IDs and secrets only in the Auth provider settings, allow the exact application /profile return URL, and test success, denial, expiry and logout. The PKCE session is tab-scoped. External OAuth credentials were unavailable locally.
- [ ] Supply the final site origin for README snippets. Example Markdown with a reserved placeholder domain is `![TokenCat](https://example.invalid/api/card/your_handle.svg)`. The SVG embeds the local approved portrait and escapes labels. Each request checks visibility. The origin sends no-store. Third-party proxies can retain old copies.
- [ ] Review spam, impersonation, signup abuse, edge-level request/body limits, read throttling, moderator access, reporting response times, backups and restoration. Current protections cover authenticated writes. Add shared perimeter limits before public exposure. Never log bearer tokens or request bodies. No automated report adjudication or billing attestation exists.
- [ ] Obtain separate approvals before activating any ranking data, deploying, enabling billing or publishing the extension. No production secrets or deployment steps are part of this build.
