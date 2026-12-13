# TokenCat — Gemini Animated GIF Prompt Pack (Canonical GIF-First Workflow)

Copy-paste these prompts directly into the Gemini consumer web app.
- For **all mascot animations**, attach **`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`** as the reference image.
- **Canonical Lock**: Every prompt below preserves the approved **white/ivory fur (`#EDEBD6`), half-lidded deadpan eyes, inverted-T mouth, pink/rose inner ears, purple collar (`#A395BB`), golden bell (`#D6B963`), body proportions, and silhouette**.
- Download each generated GIF, rename it to the exact **Target filename**, place it in `assets/pixel-art/incoming/`, and run:

```bash
python3 assets/pixel-art/tools/process_assets.py import
```
*(Both flat `#FF00FF` magenta and canonical `#9DBFCC` blue backdrops are automatically removed by `process_assets.py`, including soft paw shadows.)*

---

## Part A — Canonical Mascot Animations (`32x32` per frame)

### 1. `cat-blink` (P1 | 4 frames @ 8 FPS | Loop: Occasional)
- **Target filename**: `cat-blink.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `128x32`
- **Acceptance**: Identical body, purple collar, golden bell, and baseline across all 4 frames; only half-lidded eyes blink fully shut to flat 1px lines and reopen.
- **Prompt**:
> Using the EXACT front-facing canonical TokenCat from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, inverted-T mouth, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, exact proportions and silhouette), create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat doing a deadpan blink: half-lidded open, nearly closed, fully closed flat horizontal pixel lines, back to half-lidded open. Keep body completely still on a solid flat background (#9DBFCC or #FF00FF), 32x32 pixel-art grid, hard pixel edges only, no camera movement, no gradients, no antialiasing, no text.

### 2. `cat-walk` (P1 | 8 frames @ 8 FPS | Loop: Yes)
- **Target filename**: `cat-walk.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `256x32`
- **Acceptance**: Matches View 2 (left-facing side profile) of canonical reference with purple collar, golden bell, half-lidded eye, and upright curled tail; clean in-place 8-frame walk cycle.
- **Prompt**:
> Using the EXACT side-profile canonical TokenCat (second view from left) in the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eye, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B, short curled tail, exact proportions and silhouette), create a seamless 8-frame retro 8-bit pixel-art walk-cycle animated GIF of TokenCat walking in place facing left. Subtle 1-pixel body bob, alternating paws, tiny bell swing. Solid flat background (#9DBFCC or #FF00FF), fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no scrolling background, no gradients, no antialiasing, no text.

### 3. `cat-cooked` (P1 | 6 frames @ 8 FPS | Loop: Yes)
- **Target filename**: `cat-cooked.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `192x32`
- **Prompt**:
> Using the EXACT front-facing canonical TokenCat from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a seamless 6-frame retro 8-bit pixel-art animated GIF of TokenCat sitting completely unbothered while muted damage-red (#B96F64) and gold (#D6B963) pixel flames flicker behind and around it. Solid flat #FF00FF magenta background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

### 4. `cat-error` (P1 | 6 frames @ 8 FPS | Loop: Once)
- **Target filename**: `cat-error.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `192x32`
- **Prompt**:
> Using the EXACT front-facing canonical TokenCat from the attached reference sheet (do NOT redesign: preserve white/ivory fur #EDEBD6, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a 6-frame retro 8-bit pixel-art animated GIF of TokenCat experiencing a brief system error: 1-pixel horizontal glitch shiver, brief deadpan X-eye flicker, and a tiny red (#B96F64) pixel exclamation spark above its head before returning to half-lidded deadpan. Solid flat #FF00FF magenta background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no text letters, no gradients, no antialiasing.

### 5. `cat-sleeping` (P2 | 4 frames @ 3 FPS | Loop: Yes)
- **Target filename**: `cat-sleeping.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `128x32`
- **Prompt**:
> Using the EXACT canonical TokenCat from the attached reference sheet (preserve white/ivory fur #EDEBD6, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat sleeping peacefully with closed flat-line eyes, gentle 1-pixel breathing rise/fall, and a tiny water-blue (#9DBFCC) pixel sleep bubble expanding and shrinking (no Z letters). Solid flat #FF00FF magenta background, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing.

### 6. `cat-confused` (P2 | 4 frames @ 4 FPS | Loop: Yes)
- **Target filename**: `cat-confused.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `128x32`
- **Prompt**:
> Using the EXACT canonical TokenCat from the attached reference sheet (preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat tilting its head slightly with one ear angled and a small rare-purple (#A395BB) pixel "?" icon bobbing gently above. Solid flat #FF00FF magenta background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing.

### 7. `cat-celebrating` (P2 | 6 frames @ 10 FPS | Loop: Once)
- **Target filename**: `cat-celebrating.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `192x32`
- **Prompt**:
> Using the EXACT canonical TokenCat from the attached reference sheet (preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a 6-frame retro 8-bit pixel-art animated GIF of TokenCat doing a small deadpan celebratory hop with raised front paws and tiny gold (#D6B963) and game-green (#BBCB9D) pixel confetti sparkles, landing cleanly back on the baseline. Solid flat #FF00FF magenta background, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

### 8. `cat-touch-grass` (P2 | 4 frames @ 4 FPS | Loop: Yes)
- **Target filename**: `cat-touch-grass.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `128x32`
- **Prompt**:
> Using the EXACT canonical TokenCat from the attached reference sheet (preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat sitting deadpan while gently patting a tiny tuft of green pixel grass (#BBCB9D/#77915C) in front of its paw. Solid flat #FF00FF magenta background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

### 9. `cat-philosophical` (P2 | 4 frames @ 3 FPS | Loop: Yes)
- **Target filename**: `cat-philosophical.gif` | **Destination**: `assets/pixel-art/sprites/` | **Size**: `128x32`
- **Prompt**:
> Using the EXACT canonical TokenCat from the attached reference sheet (preserve white/ivory fur #EDEBD6, half-lidded deadpan eyes, purple collar #A395BB, golden bell #D6B963, dark olive-black 1px outline #30372B), create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat staring upward in existential contemplation with slow tail sway and a tiny floating thought dot above. Solid flat #FF00FF magenta background, fixed baseline, 32x32 pixel-art grid, hard pixel edges only, no gradients, no antialiasing, no text.

### 10. Additional Mascot States (`cat-crying`, `cat-sunglasses`, `cat-ghost`, `cat-robot`, `cat-server-admin`)
- Attach `canonical_mascot_reference_original.jpg` and preserve the exact canonical silhouette, half-lidded eyes, purple collar (`#A395BB`), and golden bell (`#D6B963`).
- Save as `cat-crying.gif` (4f@6fps), `cat-sunglasses.gif` (4f@6fps), `cat-ghost.gif` (4f@4fps), `cat-robot.gif` (4f@6fps), `cat-server-admin.gif` (4f@6fps) in `assets/pixel-art/incoming/`.

---

## Part B — Environmental Animation Layers (`envanim-*.gif`)

Generate each as a short seamless looping GIF on a flat `#FF00FF` magenta background, save as `envanim-<name>.gif` in `assets/pixel-art/incoming/`, and run `process_assets.py import`.

| Asset ID | Target Filename | Priority | Target Size | Loop | Prompt Summary (Add: `Retro 8-bit pixel-art animated GIF, solid #FF00FF magenta background, hard pixel edges, dark olive #30372B outline, no gradients, no text`) |
|---|---|---|---|---|---|
| `envanim-server-leds` | `envanim-server-leds.gif` | P1 | `128x32` (4f) | Yes | Vertical strip of retro server rack LEDs blinking in sequence with game-green (#BBCB9D), gold (#D6B963), and damage-red (#B96F64) dots |
| `envanim-gpu-fan` | `envanim-gpu-fan.gif` | P1 | `128x32` (4f) | Yes | Retro pixel-art GPU cooling fan blades rotating smoothly in 4 crisp 8-bit steps in forest-green (#77915C) and dark olive (#30372B) |
| `envanim-monitor-flicker` | `envanim-monitor-flicker.gif` | P1 | `128x32` (4f) | Yes | Retro CRT screen scanline and subtle game-green (#BBCB9D) terminal cursor flicker overlay |
| `envanim-falling-water-droplets` | `envanim-falling-water-droplets.gif` | P1 | `128x32` (4f) | Yes | Small water-blue (#9DBFCC) pixel droplets dripping and falling downward in a seamless loop |
| `envanim-water-ripples` | `envanim-water-ripples.gif` | P2 | `128x32` (4f) | Yes | Concentric flat pixel water ripples expanding outward in water-blue (#9DBFCC) and warm paper (#EDEBD6) |
| `envanim-moving-clouds` | `envanim-moving-clouds.gif` | P2 | `128x32` (4f) | Yes | Fluffy 8-bit Game Boy pixel cloud drifting gently in warm paper (#EDEBD6) with olive outline (#30372B) |
| `envanim-twinkling-stars` | `envanim-twinkling-stars.gif` | P2 | `128x32` (4f) | Yes | Cluster of tiny gold (#D6B963) and warm-ivory (#FAF8EE) 4-point pixel stars twinkling in 4 steps |
| `envanim-shooting-stars` | `envanim-shooting-stars.gif` | P2 | `128x32` (4f) | Yes | Diagonal gold (#D6B963) and ivory pixel shooting star streaking across frame |
| `envanim-falling-rain` | `envanim-falling-rain.gif` | P2 | `128x32` (4f) | Yes | Diagonal 1-pixel water-blue (#9DBFCC) retro rain streaks falling seamlessly |
| `envanim-swaying-plants` | `envanim-swaying-plants.gif` | P2 | `128x32` (4f) | Yes | Small potted pixel-art desk plant in game-green (#BBCB9D) and forest-green (#77915C) swaying gently left and right |
| `envanim-rising-smoke` | `envanim-rising-smoke.gif` | P2 | `128x32` (4f) | Yes | Wispy 8-bit pixel smoke puffs rising from an overheated server in warm paper (#EDEBD6) and muted olive |
| `envanim-fireplace` | `envanim-fireplace.gif` | P3 | `128x32` (4f) | Yes | Cozy 8-bit crackling pixel flames in damage-red (#B96F64) and gold (#D6B963) |
| `envanim-coin-rotation` | `envanim-coin-rotation.gif` | P2 | `128x32` (4f) | Yes | Gold (#D6B963) retro RPG token coin spinning 360 degrees in 4 crisp pixel steps |
| `envanim-pixel-confetti` | `envanim-pixel-confetti.gif` | P2 | `128x32` (4f) | Yes | Colorful fluttering pixel confetti squares in gold (#D6B963), water-blue (#9DBFCC), red (#B96F64), and purple (#A395BB) |
| `envanim-achievement-sparkles` | `envanim-achievement-sparkles.gif` | P2 | `128x32` (4f) | Yes | Expanding and fading golden (#D6B963) and ivory (#FAF8EE) pixel star sparkles for achievement unlocks |
