# TokenCat Pixel Art Asset Tracker (Canonical Mascot Lock)

- **Branch**: `art/pixel-asset-pack-v1`
- **Canonical Reference (Preserved Untouched)**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Design System**: `docs/art/DESIGN_SYSTEM.md`
- **Contact Sheet**: `assets/pixel-art/contact-sheet.png`
- **Manifest**: `assets/pixel-art/manifest.json`

## Summary by Batch

| Batch | Scope | Canonical Ready | Pre-Canonical Drafts | Queued / Pending |
|---|---|---:|---:|---:|
| Batch 1 | Canonical Master Character & Reference (incl. Base Body) | 5 / 5 | 0 | 0 |
| Batch 7 (Default) | Official Default Cosmetic Layers (`collar-purple`, `bell-gold`) | 2 / 2 | 0 | 0 |
| Batch 2 | Mascot Animations (17 total incl. Walk & Error) | 0 / 17 | 3 (`idle`, `coding`, `drinking`) | 17 (GIF-first in Gemini) |
| Batch 2B | Environmental Animation Layers | 0 / 15 | 0 | 15 (GIF-first in Gemini) |
| Batch 3 | Static Environments (`320x180`) | 2 / 10 | 0 | 8 |
| Batch 4 | Item Atlas & Icons (`16x16`) | 2 / 20 | 0 | 18 |
| Batch 5 | Achievement Atlas & Icons (`32x32`) | 3 / 16 | 0 | 13 (`completely-cooked` P0) |
| Batch 6 | Provider Faction Crests (`32x32`) | 0 / 12 | 0 | 12 |
| Batch 7 (Extra) | Additional Wearables & Room Props (`32x32`) | 0 / 16 | 0 | 16 |
| Batch 8 | Brand Assets | 0 / 8 | 0 | 8 |

## Production-Ready Canonical Assets

| Asset ID | Category | Native Size | Frames | Status | Path |
|---|---|---:|---:|---|---|
| `mascot_idle` | Canonical Mascot | `32x32` | 1 | `canonical_approved` | `assets/pixel-art/mascot/mascot_idle.png` |
| `mascot_idle_base` | Canonical Base Layer | `32x32` | 1 | `canonical_approved` | `assets/pixel-art/mascot/mascot_idle_base.png` |
| `mascot_icon` | Canonical Icon | `16x16` | 1 | `canonical_approved` | `assets/pixel-art/mascot/mascot_icon.png` |
| `mascot_portrait` | Canonical Portrait | `64x64` | 1 | `canonical_approved` | `assets/pixel-art/mascot/mascot_portrait.png` |
| `mascot_reference` | Canonical 4-View Sheet | `128x32` | 4 | `canonical_approved` | `assets/pixel-art/reference/mascot_reference.png` |
| `cosmetic-collar-purple` | Default Wearable (`neck_collar`) | `32x32` | 1 | `canonical_approved` | `assets/pixel-art/cosmetics/wearables/collar-purple.png` |
| `cosmetic-bell-gold` | Default Wearable (`neck_charm`) | `32x32` | 1 | `canonical_approved` | `assets/pixel-art/cosmetics/wearables/bell-gold.png` |
| `headquarters-day` | Environment | `320x180` | 1 | `production_ready` | `assets/pixel-art/environments/headquarters-day.png` |
| `headquarters-night` | Environment | `320x180` | 1 | `production_ready` | `assets/pixel-art/environments/headquarters-night.png` |
| `item-water-drop` | Item | `16x16` | 1 | `production_ready` | `assets/pixel-art/items/water-drop.png` |
| `item-gpu` | Item | `16x16` | 1 | `production_ready` | `assets/pixel-art/items/gpu.png` |
| `ach-independent-thought` | Achievement | `32x32` | 1 | `production_ready` | `assets/pixel-art/achievements/independent-thought.png` |
| `ach-tokenmaxxer` | Achievement | `32x32` | 1 | `production_ready` | `assets/pixel-art/achievements/tokenmaxxer.png` |
| `ach-hydrological-liability` | Achievement | `32x32` | 1 | `production_ready` | `assets/pixel-art/achievements/hydrological-liability.png` |

## Legacy Assets (Pre-Canonical Drafts — Do Not Mix with Mochi)
Preserved for reference only; queued for canonical Mochi Gemini GIF replacement (`--force` on import):
- `cat-idle` (`assets/pixel-art/sprites/cat-idle.png`) — `legacy` -> replace with canonical Mochi `cat-idle.gif`
- `cat-coding` (`assets/pixel-art/sprites/cat-coding.png`) — `legacy` -> replace with canonical Mochi `cat-coding.gif`
- `cat-drinking` (`assets/pixel-art/sprites/cat-drinking.png`) — `legacy` -> replace with canonical Mochi `cat-drinking.gif`
