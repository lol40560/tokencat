# TokenCat Pixel Art Validation Report — Complete 13-State Canonical Mochi Pack (`v1.0.0`)

- **Branch**: `art/pixel-asset-pack-v1`
- **Canonical Mascot**: **Mochi** (`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`)
- **Total Approved Production Assets**: **28 / 28 PASSED (0 Failed, 0 Legacy Active)**
- **Codex 13-State Mascot Pack**: **13 / 13 COMPLETE (`canonical_approved`)**
- **Contact Sheet**: `assets/pixel-art/contact-sheet.png`

## Complete 13-State Canonical Mochi Animation Pack

| # | State | Asset ID | Magic Sig | Raw → Prod Frames | Distinct | Frame Size | Sheet Size | FPS / Duration | Loop | Anchor `(x, y)` | Status |
|---:|---|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | `idle` | `cat-idle` | `GIF` | `30 → 4` | 4 | `32×32` | `128×32` | `4 FPS` (`250ms`) | `loop` | `(16, 31)` | `canonical_approved` |
| 2 | `blink` | `cat-blink` | `GIF` | `30 → 4` | 4 | `32×32` | `128×32` | `8 FPS` (`125ms`) | `occasional` | `(16, 31)` | `canonical_approved` |
| 3 | `walk` | `cat-walk` | `GIF` | `30 → 8` | 8 | `32×32` | `256×32` | `8 FPS` (`125ms`) | `loop` | `(16, 31)` | `canonical_approved` |
| 4 | `coding` | `cat-coding` | `GIF` | `30 → 6` | 6 | `32×32` | `192×32` | `8 FPS` (`125ms`) | `loop` | `(16, 31)` | `canonical_approved` |
| 5 | `drinking` | `cat-drinking` | `GIF` | `30 → 6` | 6 | `32×32` | `192×32` | `6 FPS` (`167ms`) | `loop` | `(16, 31)` | `canonical_approved` |
| 6 | `sleeping` | `cat-sleeping` | `GIF` | `30 → 4` | 4 | `48×32` | `192×32` | `3 FPS` (`333ms`) | `loop` | `(24, 31)` | `canonical_approved` |
| 7 | `crying` | `cat-crying` | `GIF` | `30 → 4` | 4 | `32×32` | `128×32` | `6 FPS` (`167ms`) | `loop` | `(16, 31)` | `canonical_approved` |
| 8 | `confused` | `cat-confused` | `GIF` | `30 → 4` | 4 | `40×40` | `160×40` | `4 FPS` (`250ms`) | `loop` | `(20, 39)` | `canonical_approved` |
| 9 | `celebrating` | `cat-celebrating` | `GIF` | `30 → 6` | 6 | `48×48` | `288×48` | `10 FPS` (`100ms`) | `once` | `(24, 47)` | `canonical_approved` |
| 10 | `cooked` | `cat-cooked` | `GIF` | `30 → 6` | 6 | `32×32` | `192×32` | `8 FPS` (`125ms`) | `loop` | `(16, 31)` | `canonical_approved` |
| 11 | `touch-grass` | `cat-touch-grass` | `GIF` | `30 → 4` | 4 | `48×32` | `192×32` | `4 FPS` (`250ms`) | `loop` | `(24, 31)` | `canonical_approved` |
| 12 | `philosophical` | `cat-philosophical` | `GIF` | `30 → 4` | 4 | `48×40` | `192×40` | `3 FPS` (`333ms`) | `loop` | `(24, 39)` | `canonical_approved` |
| 13 | `error` | `cat-error` | `GIF` | `30 → 6` | 6 | `64×40` | `384×40` | `8 FPS` (`125ms`) | `once` | `(32, 39)` | `canonical_approved` |

## Visual QA Fixes & Notes

1. **Scale-preserving frame dimensions**: Wider/taller prop scenes (`sleeping` `48×32`, `confused` `40×40`, `celebrating` `48×48`, `touch-grass` `48×32`, `philosophical` `48×40`, `error` `64×40`) use expanded frames with consistent bottom-center anchors so Mochi maintains an identical ~28px visual height across all 13 states without shrinking props (grass, CRT computer, confetti, sleep bubbles, `?`, thought cloud).
2. **`cat-celebrating` visual QA fix**: Anchored crop window directly to Mochi's Frame 0 height (`mochi_h -> 28px`) so far-flung confetti particles never shrink Mochi.
3. **`cat-sleeping` seamless loop fix**: Sampled curled-sleeping frames (`8..28`), excluding the standing intro Frame 0 so the 4-frame loop breathes seamlessly.
4. **Green & magenta chroma keying + dark-mode check**: Visually verified all 13 sheets on both warm-paper (`#EDEBD6`) and dark (`#1C2119`) backgrounds with zero chroma halo — ready for both the web dashboard and browser extension popup / in-page companion.
5. **Chat-uploaded 1-frame GIFs rejected**: The 4 GIFs attached via chat (`media_17972159*`) were flattened to 1 static frame by the chat uploader and rejected; all 9 genuine 30-frame originals were sourced cleanly from the user's downloaded `Gemini_Generated_Gif_*.gif` files and archived in `assets/pixel-art/raw/incoming_originals/`.
