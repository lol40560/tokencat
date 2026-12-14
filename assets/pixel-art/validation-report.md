# TokenCat Pixel Art Validation Report — Day 02 Canonical Batch

- **Branch**: `art/pixel-asset-pack-v1`
- **Canonical Mascot**: **Mochi** (`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`)
- **Total Approved Production Assets**: **19 / 19 PASSED (0 Failed, 0 Legacy Active)**
- **Contact Sheet**: `assets/pixel-art/contact-sheet.png`

## Day 02 Incoming Batch — Format, Frame & Visual QA Results

| Asset ID | Incoming File | Magic Signature | Raw Frames | Prod Frames | Distinct | Dimensions | FPS / Loop | Legacy Archived? | Status |
|---|---|---|---:|---:|---:|---:|---|---|---|
| `cat-idle` | `cat-idle.gif` | `GIF` | 30 | 4 | 4 | `128×32` | 4 FPS / `loop` | Yes (`raw/legacy_archive/cat-idle/`) | `canonical_approved` |
| `cat-coding` | `cat-coding.gif` | `GIF` | 30 | 6 | 6 | `192×32` | 8 FPS / `loop` | Yes (`raw/legacy_archive/cat-coding/`) | `canonical_approved` |
| `cat-drinking` | `cat-drinking.gif` | `GIF` | 30 | 6 | 6 | `192×32` | 6 FPS / `loop` | Yes (`raw/legacy_archive/cat-drinking/`) | `canonical_approved` |
| `cat-cooked` | `cat-cooked.gif` | `GIF` | 30 | 6 | 6 | `192×32` | 8 FPS / `loop` | No (new) | `canonical_approved` |
| `ach-completely-cooked` | `ach-completely-cooked.webp` | `WEBP` | 1 | 1 | 1 | `32×32` | Static | No (new) | `production_ready` |

*(Bonus file `Unknown.webp`, `2720×1530`, verified as high-res canonical reference sheet and archived to `assets/pixel-art/raw/reference/canonical_mascot_reference_original_hq.webp`.)*

## Visual QA & Browser-Extension Suitability Checks

1. **Chroma-green halo removal**: Upgraded `process_assets.py` with 2-pass bright-green border de-fringing while preserving Mochi's `#BBCB9D` sage-cream fur shading. Verified on **both** light (`#EDEBD6`) and dark (`#1C2119`) backgrounds with zero neon fringe — ready for browser-extension light/dark popups and in-page overlays.
2. **`cat-cooked.png` Frame 3 visual QA fix**: Automated sampling initially hit raw frame 18 where the eyes briefly glitched out. Resampled cleanly from valid full-height keyframes (`[0, 5, 10, 15, 24, 29]`), yielding 6 crisp distinct frames including an unbothered deadpan blink in the flames.
3. **Browser-extension popup legibility**: All 4 canonical animations (`32×32` frames, `1px` `#30372B` outline, anchor `{x: 16, y: 31}`) read crisply at `1×` (`32px`), `2×` (`64px`), and `3×` (`96px`) with `image-rendering: pixelated`.
