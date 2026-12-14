# Collector accuracy follow-up

Milestone 2.5 reported 26 compatible Desktop files, 30 comparable sessions, 53 excluded duplicates and 106 anomalous records. Those are historical figures with different denominators. The 106 cannot be assigned to specific causes from a total alone. No personal logs were reopened for Milestone 3. No external collector was installed or run.

## What the audit reports

Use the [consented audit workflow](PROVIDER_SUPPORT.md#local-verification) separately per available source. Record only totals by client and reason. The audit ignores unrelated events and omits text, filenames, paths, session IDs and arbitrary model strings. Compare the sum of issue counts to invalid lines, separately from duplicate counts. File-level groups use the last recognized client in the file. Mixed files require separate review.

|Bucket|Interpretation and follow-up|
|---|---|
|structure, metadata, other or event type|Malformed projection or missing expected fields. Reproduce with minimal synthetic shapes.|
|inheritedHistory|A fork or spawned child was excluded conservatively. One flagged header can exclude many later lines.|
|timestamp, identity, missingSession|Missing or out-of-range date, missing event or session identity. Do not use filesystem dates.|
|counter, metricBounds|Invalid values or a subset larger than its parent. Check fields before computing deltas.|
|counterRollback, subsetRollback|A cumulative counter decreased. Test replay, reset and compaction separately.|
|subsetDelta|A cached or reasoning delta exceeded its parent. Compare cumulative and last-request semantics.|
|claudeUsage, cacheVersion, cacheUsage|Incompatible assistant usage, cache contract or counts. Preserve unknowns.|
|duplicates, duplicateSessionFiles, duplicateEvents|Within-file replays, repeated final session identifiers and repeated normalized events per provider respectively. Never add these together.|

## Next verification gate

1. With new authorization, freeze one timezone and source set. Compare two read-only audits and check for changes in file coverage. Reconcile unique complete sessions to final counters by input, output, cached and reasoning separately. Investigate incomplete sessions and every mismatch before trusting attribution. Do not add subsets to totals.
2. Compare [ccusage Codex parsing](https://github.com/ccusage/ccusage/blob/9de64a03c3f44c0b606a7d91ace51636413e9b35/rust/adapters/codex/src/README.md) with synthetic fixtures for archived and compressed copies, parent replay, delta-only records, and paired compaction response IDs. TokenCat currently reads plain JSONL and excludes fork history. Keep missing provenance unclassified. Check CLI source and Desktop originator independently. Review unknown model counts against published names before extending the allowlist.
3. For [Claude Code](https://github.com/ccusage/ccusage/blob/9de64a03c3f44c0b606a7d91ace51636413e9b35/rust/adapters/claude/src/README.md), verify the selected projects root, repeated assistant blocks, message/request identity, sidechain replay and cache read/write accounting. A reused message ID alone may undercount. Test distinct responses with identical counters.
4. For [Tokscale Antigravity](https://github.com/junhoyeo/tokscale/blob/292f84c4881560a3a77c492b2409b45fa56ac4a1/crates/tokscale-core/src/sessions/antigravity.rs), compare only an existing v2 cache with millisecond timestamps and response or message IDs. Reject missing dates, flag upstream defaulted fields and avoid language-server discovery.
5. If separately authorized, compare offline aggregate reports over identical dates, roots and client versions. Tabulate differences by field and document unsupported paths. Never copy raw third-party reports into Git. Until reconciled, Desktop is partial and CLI, Claude Code and Antigravity remain experimental.
