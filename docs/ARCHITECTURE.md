# Architecture
Node 24, pnpm workspaces and Turbo orchestrate a strict TypeScript source tree. Next App Router serves a loopback shell. Relative workspace imports compile shared source directly. React consumes Zod v1 snapshot contracts in packages/shared. The app uses scoped pixel CSS and local fonts. No server endpoint receives an import.

## Data path
1. apps/collector gates source discovery. packages/providers streams JSONL by file and retains only normalized time, allowlisted model, hashed identity and numeric fields. A fingerprint of path, inode, change time, size and parser revision keys the local cache. Unchanged files reuse events. Changed files replay from the beginning so cumulative state is reconstructed. Removed sources drop out on a successful replacement.
2. packages/core deduplicates stable IDs, groups by local day and provider, counts distinct sessions and groups tokens by model. Version 1 carries timezone and days with provider, sessions, prompts and models. Each model has input, output, cached and reasoning. Missing counts are null. Strict nested schemas reject extra fields. CLI pending.json coalesces whole snapshots for optional future delivery.
3. Browser import validates again, trims by retention and saves locally. Reports derive from this snapshot or an explicitly chosen synthetic branch. packages/environment-engine serves dated reference data. packages/humor-engine selects from a local table by context, mode, seed and recent history. packages/pet-engine controls transitions. packages/ui handles rendering, motion gates and canvas layers.

## Boundaries and future work
The SQL migration stages private tables only. Keep authenticated writes closed until a server verifies owner identity, per-device monotonic revisions, safe counts, idempotency, rate limits and opt-in. Merge duplicate sources before deriving public data. Profiles must remain private by default. Publish only separate consented projections after adding revocation, suspicious-activity reports, deletion and retention jobs. Client-supplied usage cannot be fully verified.

[Browser adapters](EXTENSION.md) normalize submissions and completions independently from agent metrics. Desktop will wrap the same collector. Achievement-engine is reserved for milestone 5. Planned routes render explicit status rather than connections or rankings.
