# Provider contracts
Support applies to the listed plain JSONL shapes. Automated tests use synthetic records. Local validation requires separate explicit consent. The path examples below describe upstream conventions, not automatic scans.

|Provider|State|Source and limits|
|---|---|---|
|Claude Code|Experimental|Synthetic fixtures only. --claude DIR, typically ~/.claude/projects. Assistant message.usage with message ID or request ID. Text user UUIDs exclude meta, sidechain and tool-only content. No reasoning split.|
|Codex CLI|Experimental|Synthetic fixtures only. --codex DIR, typically ~/.codex/sessions. session_meta, turn_context and event_msg token_count or user_message. No compressed files, fork replay reconstruction or separate compaction accounting.|
|Codex Desktop|Partial|Only matching local CLI rollouts. Desktop originator metadata was observed locally. CLI requires a cli source. Ambiguous sources and earlier imports remain Codex. Model identifiers outside the allowlist become Unknown. No app database access.|
|Google Antigravity|Experimental|--antigravity DIR for existing Tokscale antigravity-cache/sessions v2 JSONL. Requires v=2, millisecond timestamp, sessionId and responseId or messageId. No RPC, private database or native discovery. Upstream may have defaulted absent counters to zero.|
|ChatGPT, Claude web, Gemini web|Experimental|Optional [Chromium extension](EXTENSION.md). Synthetic tests only. No native billing counters.|
|Cursor, Gemini CLI, OpenCode, Grok, DeepSeek, Perplexity, GitHub Copilot, Windsurf, OpenClaw|Planned|No adapters enabled.|

Unavailable means no selected readable source or defensible metric. Error means access, format or validation failed. Missing fields remain unavailable. A corrupt line increments diagnostics when parsing fails. Unrelated events are skipped. A scan without usable events keeps the previous snapshot.

## Upstream investigation
Read-only review of public code and npm metadata. No dependency, subprocess or reporter import. The commands here identify upstream interfaces and may read private data if executed. They are not TokenCat setup steps.

- [ccusage, MIT, 9de64a0](https://github.com/ccusage/ccusage/tree/9de64a03c3f44c0b606a7d91ace51636413e9b35). npm ccusage 20.1.3. npx ccusage@20.1.3 claude daily --offline --json and codex daily. Unified CLI includes Claude, Codex, OpenCode, Gemini CLI and additional agents. Daily output includes daily and totals, dates, inputTokens, outputTokens, model and cost fields depending on agent. See [Codex semantics](https://github.com/ccusage/ccusage/blob/9de64a03c3f44c0b606a7d91ace51636413e9b35/rust/adapters/codex/src/README.md). Archived sessions may live under CODEX_HOME/archived_sessions. Choose one root per provider.
- [Tokscale, MIT, 292f84c](https://github.com/junhoyeo/tokscale/tree/292f84c4881560a3a77c492b2409b45fa56ac4a1). npm tokscale 4.25.0. npx tokscale@4.25.0 models --json reports entries by client, provider, model, input, output, cacheRead, cacheWrite, reasoning, messageCount and cost plus totals. Includes Claude, Codex, Cursor, OpenCode, Gemini CLI and Antigravity. The Antigravity desktop sync uses a running local language server and normally caches under ~/.config/tokscale/antigravity-cache/sessions. TokenCat only parses existing [v2 cache records](https://github.com/junhoyeo/tokscale/blob/292f84c4881560a3a77c492b2409b45fa56ac4a1/crates/tokscale-core/src/sessions/antigravity.rs). Do not import whole third-party reports. They can contain workspace metadata.


## Local verification
Only after consenting, use one audit per source. Audit reads metadata in memory without persisting events, pending snapshots or exports. It never invokes a third-party command.

```sh
pnpm collect audit --consent --tz Asia/Taipei --codex "$HOME/.codex/sessions"
pnpm collect audit --consent --tz Asia/Taipei --claude "$HOME/.claude/projects"
pnpm collect audit --consent --tz Asia/Taipei --antigravity "$HOME/.config/tokscale/antigravity-cache/sessions"
```

Codex CLI and Desktop share a directory. The report separates explicit origins and leaves unknowns unattributed. It checks duplicate identities, cumulative replays, rejected counter regressions, invalid subset differences, subagent markers and final session counters. It validates the sanitized snapshot through a JSON round trip. Passing final-counter reconciliation cannot establish per-day attribution, complete session coverage, exact model names or prompt counts. Skipped records mark a scan incomplete. The audit uses a separate arithmetic check over the same local records, not a third-party billing comparison. Keep its output private.
