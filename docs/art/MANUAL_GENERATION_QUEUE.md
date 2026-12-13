# TokenCat Manual Generation Queue (Gemini Consumer Web App — Canonical Mascot)

Use this queue for human-assisted generation in the Gemini consumer web app.
**Canonical Reference Image (attach to EVERY mascot/cosmetic/cat-achievement prompt)**:
`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`

**Locked Canonical Character Traits (DO NOT REDESIGN)**:
White/warm-ivory fur (`#EDEBD6`), subtle sage-cream shading (`#BBCB9D`), crisp 1px dark olive-black outline (`#30372B`), **half-lidded deadpan eyes**, minimal inverted-T cat mouth, pink/rose inner ears (`#B96F64`/`#E5A9A9`), **purple collar (`#A395BB`)**, **golden bell (`#D6B963`)**, oversized rounded head, compact body, and short curled upright tail.

Drop downloaded files into `assets/pixel-art/incoming/` using the exact **Target filename** below, then run:
```bash
python3 assets/pixel-art/tools/process_assets.py import
```
*(Use `--force` only when intentionally upgrading a pre-canonical sprite to the canonical GIF version. Both flat `#FF00FF` magenta AND canonical `#9DBFCC` muted blue backdrops are supported automatically!)*

---

## P0 — Canonical Vertical Slice Completion & Upgrade

### 1. `ach-completely-cooked`
- **Asset ID**: `ach-completely-cooked`
- **Priority**: P0 (Vertical slice completion — blocked on Antigravity 429 quota)
- **Required reference image**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Expected output format**: PNG (flat `#9DBFCC` blue or `#FF00FF` magenta background)
- **Target dimensions**: `32x32` native pixels (transparent)
- **Expected animation behavior**: Static icon (`none`)
- **Target filename**: `ach-completely-cooked.png`
- **Destination directory**: `assets/pixel-art/achievements/`
- **Quality acceptance criteria**: Preserves canonical TokenCat exactly (white fur, half-lidded deadpan eyes, purple collar, golden bell, silhouette); deadpan expression surrounded by red (`#B96F64`) and gold (`#D6B963`) pixel flames; zero text, zero frame.
- **Exact generation prompt**:
> Using the EXACT canonical TokenCat character from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, inverted-T mouth, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, body proportions, and silhouette), generate a single retro 8-bit 32x32-grid pixel-art achievement icon. TokenCat sits completely deadpan and unbothered in the center surrounded by stylized pixel flames in muted damage-red (#B96F64) and gold (#D6B963). Solid flat #FF00FF magenta background, hard pixel edges only, no gradients, no antialiasing, no text, no border, no drop shadow.

### 2. `cat-idle` (Canonical GIF Upgrade)
- **Asset ID**: `cat-idle`
- **Priority**: P0 (Replaces pre-canonical draft; run import with `--force`)
- **Required reference image**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Expected output format**: Animated GIF (flat `#9DBFCC` blue or `#FF00FF` magenta background)
- **Target dimensions**: `128x32` sprite sheet (`4` frames of `32x32`)
- **Expected animation behavior**: 4 frames @ 4 FPS, seamless breathing loop (`loop`)
- **Target filename**: `cat-idle.gif`
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: Matches canonical front-facing TokenCat pixel-for-pixel (half-lidded deadpan eyes, purple collar, golden bell); subtle 1px breathing bob + gentle tail sway; zero baseline drift.
- **Exact generation prompt**:
> Using the EXACT front-facing canonical TokenCat from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, inverted-T mouth, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, exact proportions and silhouette), create a seamless 4-frame retro 8-bit pixel-art idle breathing animated GIF. Keep TokenCat centered on a solid flat background (#9DBFCC or #FF00FF) on a fixed baseline: subtle 1-pixel chest breathing bob, tiny ear twitch, and gentle curled tail sway. Hard pixel edges only, 32x32 pixel-art grid, no camera movement, no gradients, no antialiasing, no text.

### 3. `cat-coding` (Canonical GIF Upgrade)
- **Asset ID**: `cat-coding`
- **Priority**: P0 (Replaces pre-canonical draft; run import with `--force`)
- **Required reference image**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Expected output format**: Animated GIF
- **Target dimensions**: `192x32` sprite sheet (`6` frames of `32x32`)
- **Expected animation behavior**: 6 frames @ 8 FPS, seamless typing loop (`loop`)
- **Target filename**: `cat-coding.gif`
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: Canonical TokenCat (half-lidded deadpan eyes, purple collar, golden bell) rapidly tapping a tiny retro keyboard; steady baseline; crisp 32x32 pixel blocks.
- **Exact generation prompt**:
> Using the EXACT front-facing canonical TokenCat from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, inverted-T mouth, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, exact proportions and silhouette), create a seamless 6-frame retro 8-bit pixel-art animated GIF of TokenCat sitting behind a tiny retro beige/green keyboard (#EDEBD6/#BBCB9D) rapidly typing with alternating front paws while keeping its deadpan half-lidded stare. Solid flat background (#9DBFCC or #FF00FF), fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

### 4. `cat-drinking` (Canonical GIF Upgrade)
- **Asset ID**: `cat-drinking`
- **Priority**: P0 (Replaces pre-canonical draft; run import with `--force`)
- **Required reference image**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Expected output format**: Animated GIF
- **Target dimensions**: `192x32` sprite sheet (`6` frames of `32x32`)
- **Expected animation behavior**: 6 frames @ 6 FPS, seamless drinking loop (`loop`)
- **Target filename**: `cat-drinking.gif`
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: Canonical TokenCat (half-lidded deadpan eyes, purple collar, golden bell) sipping a small water-blue (#9DBFCC) bottle; steady baseline.
- **Exact generation prompt**:
> Using the EXACT front-facing canonical TokenCat from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, exact proportions and silhouette), create a seamless 6-frame retro 8-bit pixel-art animated GIF of TokenCat holding a small light-blue water bottle (#9DBFCC) in both paws, lifting it to sip deadpan, gulping, and lowering it back cleanly. Solid flat #FF00FF magenta background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

---

## P1 — Core Interactive Mascot Animations (GIF-First)

Full copy-paste prompt pack for all remaining mascot animations (`cat-blink`, `cat-walk`, `cat-cooked`, `cat-error`, `cat-sleeping`, `cat-confused`, `cat-celebrating`, `cat-touch-grass`, `cat-philosophical`, `cat-crying`, `cat-sunglasses`, `cat-ghost`, `cat-robot`, `cat-server-admin`) and all 15 environmental animation layers is in `docs/art/GEMINI_GIF_PROMPTS.md`.
