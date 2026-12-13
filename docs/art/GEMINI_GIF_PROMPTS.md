# TokenCat — Gemini Animated GIF Prompt Pack (GIF-First Workflow)

Copy-paste these prompts directly into the Gemini consumer web app.
- For **all mascot animations**, attach `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg` as the reference image.
- Download each generated GIF, rename it to the exact **Target filename**, place it in `assets/pixel-art/incoming/`, and run:

```bash
python3 assets/pixel-art/tools/process_assets.py import
```

---

## Global Style Suffix (Already Embedded in Prompts)
- Palette: `#30372B` outline, `#EDEBD6` warm paper, `#FAF8EE` ivory fur, `#E5A9A9` pink inner ears, `#BBCB9D` game green, `#77915C` forest green, `#9DBFCC` water blue, `#B96F64` damage red, `#D6B963` gold, `#A395BB` rare purple.
- Background: Solid flat bright magenta (`#FF00FF`) for clean chroma extraction.
- Hard pixel edges only, no antialiasing, no gradients, no text, no ground shadow.

---

## Part A — Mascot Animations (`32x32` per frame)

### 1. `cat-sleeping` (P2 | 4 frames @ 3 FPS | Loop: Yes)
- **Asset ID**: `cat-sleeping` | **Target filename**: `cat-sleeping.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `128x32` | **Acceptance**: Curled/seated snoozing cat, rhythmic gentle breathing rise/fall, floating pixel sleep bubble (no letters).
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat sleeping peacefully with closed happy-line eyes, slow gentle 1-pixel breathing rise and fall, and a tiny water-blue (#9DBFCC) pixel sleep bubble expanding and shrinking. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no letters or Z text, no gradients, no antialiasing, no ground shadow.

### 2. `cat-confused` (P2 | 4 frames @ 4 FPS | Loop: Yes)
- **Asset ID**: `cat-confused` | **Target filename**: `cat-confused.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `128x32` | **Acceptance**: Slight head tilt left-right with tiny purple pixel question mark icon bobbing above ear.
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat looking confused, tilting its head slightly side to side with one ear angled and a small rare-purple (#A395BB) pixel "?" bubble bobbing gently above. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no ground shadow.

### 3. `cat-celebrating` (P2 | 6 frames @ 10 FPS | Loop: Once)
- **Asset ID**: `cat-celebrating` | **Target filename**: `cat-celebrating.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `192x32` | **Acceptance**: Joyful hop with raised paws and 2–3 gold/green pixel confetti dots; lands cleanly on baseline.
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a 6-frame retro 8-bit pixel-art animated GIF of TokenCat celebrating: raising both front paws, doing a small joyful hop in place with tiny gold (#D6B963) and game-green (#BBCB9D) pixel confetti sparkles, and landing back on the exact baseline. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text, no ground shadow.

### 4. `cat-touch-grass` (P2 | 4 frames @ 4 FPS | Loop: Yes)
- **Asset ID**: `cat-touch-grass` | **Target filename**: `cat-touch-grass.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `128x32` | **Acceptance**: TokenCat gently patting a tiny tuft of game-green/forest-green grass with its paw.
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat sitting deadpan while gently reaching one paw down to pat a tiny tuft of green pixel grass (#BBCB9D / #77915C) in front of it. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text, no ground shadow.

### 5. `cat-philosophical` (P2 | 4 frames @ 3 FPS | Loop: Yes)
- **Asset ID**: `cat-philosophical` | **Target filename**: `cat-philosophical.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `128x32` | **Acceptance**: Thousand-yard existential stare upward, subtle slow tail sway, tiny floating thought dot.
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat gazing upward in deep existential contemplation with a deadpan stare, tiny paw under chin, slow tail sway, and a tiny floating pale-paper thought dot above. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text, no ground shadow.

### 6. `cat-crying` (P3 | 4 frames @ 6 FPS | Loop: Yes)
- **Asset ID**: `cat-crying` | **Target filename**: `cat-crying.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `128x32` | **Acceptance**: Deadpan cat with two animated water-blue (#9DBFCC) pixel tear streams.
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat with a deadpan face as comical waterfalls of water-blue (#9DBFCC) pixel tears stream down from both eyes. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text, no ground shadow.

### 7. `cat-sunglasses` (P3 | 4 frames @ 6 FPS | Loop: Once)
- **Asset ID**: `cat-sunglasses` | **Target filename**: `cat-sunglasses.gif` | **Destination**: `assets/pixel-art/sprites/`
- **Required reference**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Target dimensions**: `128x32` | **Acceptance**: Dark pixel sunglasses drop onto eyes with a crisp 1-pixel white glint sweep.
- **Prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a 4-frame retro 8-bit pixel-art animated GIF of dark pixel sunglasses dropping onto TokenCat's eyes followed by a crisp white pixel glint across the lenses. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text, no ground shadow.

### 8. `cat-ghost` / `cat-robot` / `cat-server-admin` (P3 | 4 frames each | Loop: Yes)
- **Target filenames**: `cat-ghost.gif`, `cat-robot.gif`, `cat-server-admin.gif` (drop into `assets/pixel-art/incoming/`)
- **Destination**: `assets/pixel-art/sprites/` | **Dimensions**: `128x32` each
- **Prompt template**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 4-frame retro 8-bit pixel-art animated GIF of TokenCat as [GHOST: translucent pale-purple #A395BB ghostly floating cat bobbing up and down | ROBOT: metallic paper-and-green #EDEBD6/#BBCB9D robotic TokenCat with blinking gold antenna | SERVER ADMIN: TokenCat wearing tiny headset and holding a blinking green/red server cable]. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text.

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
