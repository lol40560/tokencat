# TokenCat Manual Generation Queue (Day 03 — Next Priority Batch)

All Day 02 P0 assets (`cat-idle`, `cat-coding`, `cat-drinking`, `cat-cooked`, `ach-completely-cooked`) are now **approved and shipped**!

**Canonical Reference Image (attach to EVERY Mochi prompt)**:
`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`

Drop downloaded GIFs/PNGs into `assets/pixel-art/incoming/` and run:
```bash
python3 assets/pixel-art/tools/process_assets.py import
```
*(Bright chroma green `#00FF00`, flat `#FF00FF` magenta, and canonical `#9DBFCC` blue backdrops are all supported automatically!)*

---

## P1 — Next Core Extension & Dashboard Mascot Animations (GIF-First)

### 1. `cat-blink` (High-frequency companion life!)
- **Asset ID**: `cat-blink` | **Priority**: P1 | **Format**: Animated GIF
- **Target filename**: `cat-blink.gif` | **Destination**: `assets/pixel-art/sprites/` | **Dimensions**: `128×32` (`4` frames @ 8 FPS, `occasional`)
- **Required reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Acceptance**: Identical body, purple collar, golden bell, and baseline; only half-lidded eyes close cleanly to flat 1px lines and reopen.
- **Exact generation prompt**:
> Using the EXACT front-facing canonical TokenCat (Mochi) from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, inverted-T mouth, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, exact proportions and silhouette), create a seamless retro 8-bit pixel-art animated GIF of Mochi blinking deadpan: half-lidded open, nearly closed, fully closed flat horizontal pixel lines, back to half-lidded open. Keep body completely still on a solid flat bright chroma-green (#00FF00) background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no camera movement, no gradients, no antialiasing, no text.

### 2. `cat-error` (Rate-limit / API error state for Extension & Dashboard)
- **Asset ID**: `cat-error` | **Priority**: P1 | **Format**: Animated GIF
- **Target filename**: `cat-error.gif` | **Destination**: `assets/pixel-art/sprites/` | **Dimensions**: `192×32` (`6` frames @ 8 FPS, `once`)
- **Required reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Acceptance**: Brief 1px horizontal glitch shiver + red pixel `!` spark above head; Mochi's purple collar and golden bell remain intact.
- **Exact generation prompt**:
> Using the EXACT front-facing canonical TokenCat (Mochi) from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, exact proportions and silhouette), create a retro 8-bit pixel-art animated GIF of Mochi experiencing a brief system error: subtle 1-pixel horizontal glitch shiver, brief deadpan X-eye flicker, and a tiny muted red (#B96F64) pixel spark above its head before settling back to half-lidded deadpan. Solid flat bright chroma-green (#00FF00) background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no text letters, no gradients, no antialiasing.

### 3. `cat-sleeping` (Idle/AFK state for Extension & Dashboard)
- **Asset ID**: `cat-sleeping` | **Priority**: P1 | **Format**: Animated GIF
- **Target filename**: `cat-sleeping.gif` | **Destination**: `assets/pixel-art/sprites/` | **Dimensions**: `128×32` (`4` frames @ 3 FPS, `loop`)
- **Required reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Acceptance**: Closed flat-line eyes, slow 1px breathing rise/fall, tiny water-blue sleep bubble (no Z letters); purple collar and golden bell intact.
- **Exact generation prompt**:
> Using the EXACT canonical TokenCat (Mochi) from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a seamless retro 8-bit pixel-art animated GIF of Mochi snoozing peacefully with closed flat-line eyes, slow gentle 1-pixel breathing rise and fall, and a tiny water-blue (#9DBFCC) pixel sleep bubble expanding and shrinking (no letters or Z text). Solid flat bright chroma-green (#00FF00) background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing.

### 4. `cat-walk` (In-page companion patrol / room walk cycle)
- **Asset ID**: `cat-walk` | **Priority**: P1 | **Format**: Animated GIF
- **Target filename**: `cat-walk.gif` | **Destination**: `assets/pixel-art/sprites/` | **Dimensions**: `256×32` (`8` frames @ 8 FPS, `loop`)
- **Required reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Acceptance**: Matches View 2 (left-facing side profile) of canonical Mochi with purple collar, golden bell, half-lidded eye, and upright curled tail.
- **Exact generation prompt**:
> Using the EXACT side-profile canonical TokenCat (Mochi — second view from left) in the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eye, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, short curled tail, exact proportions and silhouette), create a seamless retro 8-bit pixel-art walk-cycle animated GIF of Mochi walking in place facing left with alternating paws and subtle 1-pixel body bob. Solid flat bright chroma-green (#00FF00) background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no scrolling background, no gradients, no antialiasing, no text.

### 5. `cat-celebrating` (Achievement unlock celebration)
- **Asset ID**: `cat-celebrating` | **Priority**: P1 | **Format**: Animated GIF
- **Target filename**: `cat-celebrating.gif` | **Destination**: `assets/pixel-art/sprites/` | **Dimensions**: `192×32` (`6` frames @ 10 FPS, `once`)
- **Required reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Acceptance**: Deadpan happy hop with raised front paws and gold/paper pixel confetti sparkles; lands cleanly on baseline.
- **Exact generation prompt**:
> Using the EXACT front-facing canonical TokenCat (Mochi) from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a retro 8-bit pixel-art animated GIF of Mochi celebrating with a small deadpan hop, raised front paws, and tiny gold (#D6B963) and water-blue (#9DBFCC) pixel confetti sparkles, landing cleanly back on the baseline. Solid flat bright chroma-green (#00FF00) background, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

---

## P2 — Remaining Codex States & Environmental Layers
- Remaining 4 Codex states: `cat-confused.gif`, `cat-crying.gif`, `cat-touch-grass.gif`, `cat-philosophical.gif` (full prompts in `docs/art/GEMINI_GIF_PROMPTS.md`).
- Top environmental animation layers: `envanim-server-leds.gif`, `envanim-gpu-fan.gif`, `envanim-monitor-flicker.gif`, `envanim-falling-water-droplets.gif`.
