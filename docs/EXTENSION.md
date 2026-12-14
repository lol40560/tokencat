# The Dependency · Chromium private beta candidate

The extension works independently of HQ. [Optional signed uploads](BETA.md) require separate pairing and cloud consent. Local use has no server dependency, model API or telemetry. A chat site still needs its normal connection. Erasing local data removes the local signing key. Revoke in Player to remove cloud records.

## Install

Use Node 24 and pnpm 12.14.0. The workspace lock pins WXT 0.21.5, Vite 8.4.2, the React module 1.2.2, React 19.3.1 and strict TypeScript 7.0.2. From the root run

```sh
pnpm install --frozen-lockfile
pnpm extension:build
```

1. Open `chrome://extensions` in desktop Chrome 120+ and turn on Developer mode.
2. Choose Load unpacked and select `apps/extension/.output/chrome-mv3` containing manifest.json. A prebuilt copy of this directory also works. Keep it in place. Pin TokenCat. For an update rebuild in place, click Reload and refresh existing provider tabs.
3. Click **Allow** beside one site and accept that origin's native Chrome prompt. Reload the chat tab if needed. Other sites stay off. The settings gear opens the full table and privacy controls. A dash means unknown.
4. Pause globally or per site. Revoke via × or Settings to stop observation and release access. Existing counters remain. If Chrome still lists the site, remove access in Chrome's extension details.
5. **Erase extension data** clears all counters, duplicate keys, settings and consent, unregisters observers and requests permission removal. Downloaded files and HQ imports are independent copies. Use HQ Settings to clear that origin too.

## Transfer to HQ

```sh
pnpm build
pnpm --filter @tokencat/web start -p 3377
```

Use **Export JSON**, then **Open Headquarters** and **Import JSON**. HQ opens only the numeric loopback address on the configured port. Nothing is passed in its URL. Use a local port you control. For development set the port to 3000. The file is private and unencrypted. Browser v1 has kind `tokencat.browser`, timezone and unique date/provider rows. No IDs or settings are exported. The strict parser rejects extra properties and invalid counts. Import replaces the browser snapshot on this origin. It preserves the original agent v1 snapshot and its export. Each report shows its own date range. Browser activity never increases agent totals.

## Collection and limits

- The production manifest contains storage, scripting and three optional HTTPS origins. No static content script, incognito, wildcard domain or external messaging. [Chrome permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions) and [runtime registration](https://developer.chrome.com/docs/extensions/reference/api/scripting) gate an isolated top-frame script. The worker checks sender origin, frame, enabled state and permission before recording. An old tab can briefly retain a stopped or detached observer after Chrome changes access. Reload it if necessary.
- ChatGPT, Claude and Gemini use distinct composer, turn and streaming selectors. A trusted unmodified Enter outside composition, submit, edit or retry arms a short-lived action. New prompts require a new user turn and a generation signal or additional answer. Edits and retries require a generation signal or additional answer. Starts indicate UI evidence of generation. Explicit completion controls or a settled stream ending without a visible error count as finishes. A stop click cancels pending completion. Earlier starts remain observed. History alone cannot arm a submission.
- Waiting means no recent interface check. Ready means a recognized composer or confirmed interaction. A missing composer or unresolved attempt (25 seconds to start, five minutes total once started) can yield Degraded. Health reflects the last reporting tab. Localized labels, UI experiments, delayed failures, virtualized threads, new routes, rapid overlapping actions and interrupted streams may cause missed or misclassified events. Only one attempt per tab is pending. A refresh discards that attempt. A displayed model is recorded only on an exact allowlist match and cannot verify backend routing.
- Approximate seconds use five-second samples after trusted pointer, wheel, composer input or submit interaction. Only a visible, focused, active tab qualifies. Blur or hiding resets the interval. Discard long gaps and stop after 60 idle seconds. Clip overlap across tabs and truncate fractional seconds. Days use the local timezone captured at initialization. A late response may finish on a different day.
- Optional visible-token estimation starts off. It uses the ceiling of rendered message body length in UTF-16 units divided by four, only for eligible new prompts and newly identified completed answers. Message strings never enter storage or messages to the worker. Drafts, edit inputs and recognized attachment containers are skipped. This rough proxy varies with language, formatting and markup. There is no tokenizer or billing estimate. No observed workload matches the registry's historical Gemini median text benchmark. Water coverage is 0% and consumption remains unknown.
- A serialized worker persists a v2 ledger in trusted-context chrome.storage.local. Each action uses a random UUID. Retries reuse it and each phase is deduplicated by provider, phase and ID. Only committed events survive shutdown. A v1 aggregate migrates with consent off. Unsupported versions fail closed. Default retention is 30 days. Choose 7, 30, 90 or 365. Daily data and keys expire together on access or retention change. Local quota and sudden process loss may interrupt recording. Keep private exports.
- Miniature Mochi starts off. Drag the cat to position it, hide with × until reload, or turn it off independently. Its closed shadow tree is separate from the conversation. It hides on detected control collisions. New markup can evade detection. Position is temporary. The art build filters the validated catalog and uses the shared frame timing function with approved static fallback. Rebuild when the manifest changes. Fonts and licenses ship locally.

## Automated verification

After building both targets, install Playwright Chromium if needed with `pnpm exec playwright install chromium`. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm assets`, `pnpm smoke` and `pnpm extension:test`. The two browser suites use loopback port 3489 sequentially. Playwright opens the real production extension to test zero grants. For positive flows it pregrants hosts in a temporary manifest copy only, still requiring the extension's own per-site opt-in. Network routes fulfill provider URLs with synthetic DOM fixtures. Screenshots under test-results show synthetic counters in the built UI. These tests cannot certify native permission prompts or live provider markup.

## Manual live-provider checklist

Run separately for chatgpt.com, claude.ai and gemini.google.com, only during authorized normal use. Record only date, Chrome version, site, locale, action, expected and observed count changes and status. Never save chat screenshots or conversation identifiers.

- [ ] Fresh profile, no site grants. Decline one permission and verify tracking stays off. Approve just one and inspect Chrome site access.
- [ ] Open existing history, reload, switch conversations and abandon a draft. No new submission. Try IME and Shift+Enter before submitting.
- [ ] Send once via button and once via Enter. Check one new prompt per accepted submission, one start and at most one completion. Check stop, failure, edit and retry separately. Review the status if a signal is missing.
- [ ] Check two tabs, an unfocused window and 60 seconds idle. Verify no concurrent time accrual. Restart Chrome, inspect retained totals and check no history replay.
- [ ] Enable estimation separately and inspect only exported field names and aggregates. Check companion placement, dragging, dismissal, keyboard access and reduced motion.
- [ ] Exercise both pause controls. Revoke from the extension and separately from Chrome. Ensure access, script registration and new counts stop. Verify incognito is unavailable.
- [ ] Import into private HQ alongside an agent save. Check desktop and mobile widths, retention, then erase extension data and clear HQ independently. Remove test downloads.

## Canonical pack and optional HQ handoff

Click Mochi in the popup or click the companion without dragging to cycle the 13 approved poses. The preview returns to automatic behavior after five seconds. HQ has a pose selector and Sprite Lab has a replayable gallery. A browser export imported into HQ may be separately uploaded by its owner in [Player](HALL.md). This requires cloud configuration, login, consent, device registration and an explicit upload. The extension never acquires a Supabase session. See the [pending live verification report](LIVE_VERIFICATION.md).
