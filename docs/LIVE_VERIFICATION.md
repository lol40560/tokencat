# Browser verification gate · 2026-12-14

**Pending.** No automated provider prompts were sent. All browser metrics remain ineligible for public ranking. Synthetic Chromium and actual authenticated sites are separate gates. Reference [manual procedure](EXTENSION.md#manual-live-provider-checklist) and [collector diagnostics](COLLECTOR_DIAGNOSTICS.md). Do not capture content, model prompts, account identifiers, URLs or screenshots of a live conversation.

|Site|Live Chrome build / locale|Date|Consent|New / edit / retry|Start / finish|Time / navigation|Revoke / erase|Verdict|
|---|---|---|---|---|---|---|---|---|
|ChatGPT|—|—|Pending|—|—|—|—|Unvalidated|
|Claude|—|—|Pending|—|—|—|—|Unvalidated|
|Gemini|—|—|Pending|—|—|—|—|Unvalidated|

Record each action as expected delta, observed delta, adapter health and pass/fail/unknown. Unknown never means zero. Start with a fresh profile and the production unpacked build. Decline, allow, revoke via Chrome and reauthorize each site separately.

|Action|Expected observation|
|---|---|
|Open history, reload, SPA change, abandon draft, Shift+Enter, IME conversion|No new submission|
|Accepted Enter or click|One new submission per action|
|Edit and resubmit, then regenerate|One edit and one retry, no additional new submission|
|Successful stream, failure before confirmation, interrupted stream|One completion on success only. Preserve previously observed starts|
|Two windows, blur, 60 seconds idle|No overlapping time or unattended accrual|
|Restart, pause, revoke, delete|No replay, no new events during suspension, deleted state stays empty|
|Private export and import|Only expected aggregates. Agent totals unchanged|

For defects log site, build, locale, operation, anonymous count deltas, synthetic reproduction, patch commit and manual retest. None reported yet. Passing this checklist does not grant permission to enable public rankings.
