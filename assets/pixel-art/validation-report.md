# TokenCat Pixel Art Validation Report — Batch 1 & Vertical Slice

- **Branch**: `art/pixel-asset-pack-v1`
- **Generation Channel**: Antigravity built-in `image-generator` (unverified backend model; explicitly approved by user; no paid API keys configured)
- **Post-Processing**: Deterministic inner-cell median block downsampling, flood-fill chroma removal with 2-pass magenta JPEG de-fringing, 17-color TokenCat restricted palette quantization, bottom-center baseline normalization, and valley-split sprite sheet slicing.
- **Contact Sheet**: `assets/pixel-art/contact-sheet.png`

## Automated + Visual QA Summary

| Asset ID | File | Dimensions | Frames | Colors | Transparency | Baselines | Status |
|---|---|---:|---:|---:|:---:|---|---|
| `mascot_idle` | `assets/pixel-art/mascot/mascot_idle.png` | `32x32` | 1 | 6 | Yes (binary) | `[31]` | PASS |
| `mascot_icon` | `assets/pixel-art/mascot/mascot_icon.png` | `16x16` | 1 | 4 | Yes (binary) | `[15]` | PASS |
| `mascot_portrait` | `assets/pixel-art/mascot/mascot_portrait.png` | `64x64` | 1 | 6 | Yes (binary) | `[64]` | PASS |
| `mascot_reference` | `assets/pixel-art/reference/mascot_reference.png` | `128x32` | 4 | 6 | Yes (binary) | `[31, 31, 31, 31]` | PASS |
| `cat-idle` | `assets/pixel-art/sprites/cat-idle.png` | `128x32` | 4 | 12 | Yes (binary) | `[31, 31, 31, 31]` | PASS |
| `cat-coding` | `assets/pixel-art/sprites/cat-coding.png` | `192x32` | 6 | 14 | Yes (binary) | `[31, 31, 31, 31, 31, 31]` | PASS |
| `cat-drinking` | `assets/pixel-art/sprites/cat-drinking.png` | `192x32` | 6 | 14 | Yes (binary) | `[31, 31, 31, 31, 31, 31]` | PASS |
| `headquarters-day` | `assets/pixel-art/environments/headquarters-day.png` | `320x180` | 1 | 17 | Opaque (bg) | N/A | PASS |
| `headquarters-night` | `assets/pixel-art/environments/headquarters-night.png` | `320x180` | 1 | 15 | Opaque (bg) | N/A | PASS |
| `item-water-drop` | `assets/pixel-art/items/water-drop.png` | `16x16` | 1 | 4 | Yes (binary) | N/A | PASS |
| `item-gpu` | `assets/pixel-art/items/gpu.png` | `16x16` | 1 | 5 | Yes (binary) | N/A | PASS |
| `ach-independent-thought` | `assets/pixel-art/achievements/independent-thought.png` | `32x32` | 1 | 11 | Yes (binary) | N/A | PASS |
| `ach-tokenmaxxer` | `assets/pixel-art/achievements/tokenmaxxer.png` | `32x32` | 1 | 12 | Yes (binary) | N/A | PASS |
| `ach-hydrological-liability` | `assets/pixel-art/achievements/hydrological-liability.png` | `32x32` | 1 | 11 | Yes (binary) | N/A | PASS |

## Visual QA Fixes Applied Before Commit

1. **Magenta JPEG halo & stray pink outline pixels** on Batch 1 mascot assets: resolved via 2-pass border de-fringing + pink-hue-gated mascot quantization.
2. **16x16 `mascot_icon.png` legibility**: hand-polished pixel matrix from master mascot so both ears, both eyes, nose/mouth, and silhouette read unmistakably at 16x16.
3. **`cat-drinking.png` tail bleed between adjacent frames**: replaced naive `w/6` slicing with zero-density column valley splitting (`[40, 240, 454, 667, 878, 1091, 1304]`).
4. **`headquarters-day.png` outer dark bezel**: trimmed 5.5% border from raw output prior to 320x180 quantization so the interior fills the viewport edge-to-edge.
5. **`gpu.png` 16x16 readability**: hand-sharpened twin cooling fans and gold PCIe connector pins.

## Missing Vertical Slice Asset (Quota-Blocked)

- **`ach-completely-cooked` (`completely-cooked.png`)**: Antigravity built-in image generator returned `RESOURCE_EXHAUSTED` (HTTP 429). Not substituted; queued as **P0** in `docs/art/MANUAL_GENERATION_QUEUE.md` for manual Gemini generation.
