# TokenCat Pixel Art Asset Tracker

- **Branch**: `art/pixel-asset-pack-v1`
- **Master Reference**: `assets/pixel-art/reference/mascot_reference.png` (raw: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`)
- **Contact Sheet**: `assets/pixel-art/contact-sheet.png`
- **Manifest**: `assets/pixel-art/manifest.json`

## Summary by Batch

| Batch | Scope | Production Ready | Queued / Pending | Channel |
|---|---|---:|---:|---|
| Batch 1 | Master Character & Reference | 4 / 4 | 0 | Antigravity |
| Batch 2 | Mascot Animations (17 total incl. Walk & Error) | 3 / 17 | 14 | Hybrid (Antigravity + Gemini GIF) |
| Batch 2B | Environmental Animation Layers | 0 / 15 | 15 | Gemini GIF |
| Batch 3 | Static Environments (320x180) | 2 / 10 | 8 | Hybrid (Antigravity + Gemini Image) |
| Batch 4 | Item Atlas & Icons (16x16) | 2 / 20 | 18 | Hybrid |
| Batch 5 | Achievement Atlas & Icons (32x32) | 3 / 16 | 13 | Hybrid (`completely-cooked` P0) |
| Batch 6 | Provider Faction Crests (32x32) | 0 / 12 | 12 | Gemini Image |
| Batch 7 | Cosmetics (Wearables + Room Props) | 0 / 16 | 16 | Gemini Image |
| Batch 8 | Brand Assets | 0 / 8 | 8 | Gemini Image |
| **Total** | **Vertical Slice + Full Roadmap** | **14** | **104** | **Human + AI Hybrid** |

## Completed Assets (Validated & Production Ready)

| Asset ID | Batch | Native Size | Frames | FPS | Loop | Path |
|---|---|---:|---:|---:|---|---|
| `mascot_idle` | Batch 1 | `32x32` | 1 | — | none | `assets/pixel-art/mascot/mascot_idle.png` |
| `mascot_icon` | Batch 1 | `16x16` | 1 | — | none | `assets/pixel-art/mascot/mascot_icon.png` |
| `mascot_portrait` | Batch 1 | `64x64` | 1 | — | none | `assets/pixel-art/mascot/mascot_portrait.png` |
| `mascot_reference` | Batch 1 | `128x32` | 4 | — | none | `assets/pixel-art/reference/mascot_reference.png` |
| `cat-idle` | Batch 2 | `128x32` | 4 | 4 | loop | `assets/pixel-art/sprites/cat-idle.png` |
| `cat-coding` | Batch 2 | `192x32` | 6 | 8 | loop | `assets/pixel-art/sprites/cat-coding.png` |
| `cat-drinking` | Batch 2 | `192x32` | 6 | 6 | loop | `assets/pixel-art/sprites/cat-drinking.png` |
| `headquarters-day` | Batch 3 | `320x180` | 1 | — | none | `assets/pixel-art/environments/headquarters-day.png` |
| `headquarters-night` | Batch 3 | `320x180` | 1 | — | none | `assets/pixel-art/environments/headquarters-night.png` |
| `item-water-drop` | Batch 4 | `16x16` | 1 | — | none | `assets/pixel-art/items/water-drop.png` |
| `item-gpu` | Batch 4 | `16x16` | 1 | — | none | `assets/pixel-art/items/gpu.png` |
| `ach-independent-thought` | Batch 5 | `32x32` | 1 | — | none | `assets/pixel-art/achievements/independent-thought.png` |
| `ach-tokenmaxxer` | Batch 5 | `32x32` | 1 | — | none | `assets/pixel-art/achievements/tokenmaxxer.png` |
| `ach-hydrological-liability` | Batch 5 | `32x32` | 1 | — | none | `assets/pixel-art/achievements/hydrological-liability.png` |

## Next Immediate Actions

1. Generate **P0** `ach-completely-cooked.png` in Gemini (see `docs/art/MANUAL_GENERATION_QUEUE.md`) to close out the vertical slice 100%.
2. Generate **P1** GIF-first mascot animations (`cat-blink.gif`, `cat-walk.gif`, `cat-cooked.gif`, `cat-error.gif`) and core environmental animations (`envanim-server-leds.gif`, `envanim-gpu-fan.gif`, `envanim-monitor-flicker.gif`, `envanim-falling-water-droplets.gif`).
3. Drop downloaded files into `assets/pixel-art/incoming/` and run `python3 assets/pixel-art/tools/process_assets.py import`.
