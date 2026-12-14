# Architecture
Node 24, pnpm workspaces and Turbo orchestrate a strict TypeScript source tree. Next App Router serves a loopback shell. Relative workspace imports compile shared source directly. React consumes Zod v1 snapshot contracts in packages/shared. The app uses scoped pixel CSS and local fonts. No server endpoint receives an import.

## Data path
1. apps/collector gates source discovery. packages/providers streams JSONL by file and retains only normalized time, allowlisted model, hashed identity and numeric fields. A fingerprint of path, inode, change time, size and parser revision keys the local cache. Unchanged files reuse events. Changed files replay from the beginning so cumulative state is reconstructed. Removed sources drop out on a successful replacement.
2. packages/core deduplicates stable IDs, groups by local day and provider, counts distinct sessions and groups tokens by model. Version 1 carries timezone and days with provider, sessions, prompts and models. Each model has input, output, cached and reasoning. Missing counts are null. Strict nested schemas reject extra fields. CLI pending.json coalesces whole snapshots for optional future delivery.
3. Browser import validates again, trims by retention and saves locally. Reports derive from this snapshot or an explicitly chosen synthetic branch. packages/environment-engine serves dated reference data. packages/humor-engine selects from a local table by context, mode, seed and recent history. packages/pet-engine controls transitions. packages/ui handles rendering, motion gates and canvas layers.

## Optional cloud path

Player reads one selected sanitized import at a time into a per-account queue. A server gateway verifies the session and maps known models to allowlisted numeric codes. Supabase RPCs enforce device and revision checks, apply retention and expose opt-in public projections. The leaderboard uses live SQL ranking over one representative row per account, day and provider. See [Hall contracts](HALL.md) for query boundaries. The original local format is unchanged.
