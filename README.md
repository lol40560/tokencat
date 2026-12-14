# TokenCat

**Artificial intelligence. Natural stupidity.**

Track your prompts. Flex your brainrot. Question your life choices.

Milestone 4.5 · [Private beta guide and release gates](docs/BETA.md). Visit /environment for The Last Drop, /wrapped for opt-in PNG reports and /development for founder-approved disclosure. Local play requires no account or cloud keys. Private UTC device feeds are optional. Competitive rankings remain closed.

Milestone 4.6 adds the [Living World](docs/LIVING_WORLD.md). Open /dashboard for the game viewport and use Settings to switch to Analytics Mode.

## Start

Use Node 24 and pnpm 12.14.0 from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Visit [the game](http://127.0.0.1:3000), [sample HQ](http://127.0.0.1:3000/dashboard?demo) or [sprite lab](http://127.0.0.1:3000/dev/sprite-lab). Interact with the cat, fireplace, window, plant, television or water drop. Sound starts muted. The lab accepts temporary PNGs in memory.

## Hall of Shame

The [local Supabase guide](docs/HALL.md) covers email and OAuth configuration, account privacy, the import queue, scoring, local tests and deployment gates. Visit /profile, /leaderboard and /u/your_handle. Synthetic users exist only during the isolated DB suite. See [test results](docs/MILESTONE4.md) and [pending live checks](docs/LIVE_VERIFICATION.md).

## The Dependency

Run `pnpm extension:build` and load `apps/extension/.output/chrome-mv3` through Developer mode in `chrome://extensions`. Enable each provider individually. Use Export JSON and import it at HQ. See the [installation and live test checklist](docs/EXTENSION.md) and [collector diagnostic plan](docs/COLLECTOR_DIAGNOSTICS.md).

## Collect locally

Only proceed if you agree to read all plain JSONL files recursively in the selected directories. Choose narrow trusted paths. Replace DIR below or combine multiple provider flags in one scan. Do not upload raw logs.

```sh
pnpm collect doctor
pnpm collect discover --consent --codex DIR
pnpm collect audit --consent --codex DIR --tz Asia/Taipei
pnpm collect scan --consent --tz Asia/Taipei --codex DIR --claude OTHER_DIR --file usage.local.json
```

Remove flags you do not need. Antigravity requires an existing Tokscale v2 sessions cache via --antigravity DIR. If no provider flags are passed, discovery and scans consult only explicitly configured CODEX_HOME/sessions and CLAUDE_CONFIG_DIR/projects. Discovery lists counts without parsing contents. Each scan builds a replacement snapshot from the selected sources. Use a fresh output name. Existing exports are never overwritten.

Open HQ → Import JSON and choose usage.local.json. Check the timezone, most recent day, recorded coverage and model rows. Demo data is isolated. Importing replaces the local save even from demo. Export from HQ or use the commands below.

```sh
pnpm collect export --file second.local.json
pnpm collect import --file second.local.json
pnpm collect clear --yes
```

The last command clears TokenCat's own CLI cache, pending snapshot and save only. Delete standalone exports separately. Use Settings for browser retention or deletion. TOKENCAT_HOME overrides the CLI storage directory. Scan with --queue to keep one replaceable offline snapshot. No sender exists. See [privacy](docs/PRIVACY.md).

## Check

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm smoke
pnpm assets
```

Stop dev before rebuilding in the same checkout. Smoke starts an isolated production server on loopback port 3489. Approved art is prepared automatically. Unavailable animations use static Mochi. See the [art handoff](docs/ASSET_MANIFEST.md). No deployment, extension installation or cloud provisioning is part of setup.

[Product](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Providers](docs/PROVIDER_SUPPORT.md) · [Metrics](docs/METRICS_METHODOLOGY.md) · [Design](docs/DESIGN_SYSTEM.md) · [Security](docs/SECURITY.md) · [Roadmap](docs/ROADMAP.md) · [MIT](LICENSE)
