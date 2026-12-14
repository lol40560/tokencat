# TokenCat — Art Pack v1.1: World Expansion Specification & Gemini Prompt Pack

- **Branch**: `art/world-expansion-v1` (branched from `art/pixel-asset-pack-v1`)
- **Machine-Readable Spec**: `assets/pixel-art/world-expansion-manifest.json`
- **Canonical Mascot Preserved**: **Mochi** (all 28 canonical assets & 13 animations untouched)
- **Restricted Palette**: `#30372B` outline, `#EDEBD6` warm paper, `#BBCB9D` game green, `#77915C` forest green, `#9DBFCC` water blue, `#B96F64` damage red, `#D6B963` gold, `#A395BB` rare purple (+ approved 9 dark/light supplementary shades in `DESIGN_SYSTEM.md`).

---

## Part 1 — Environments (`320×180` Native Pixels, 16:9, Opaque)

### Shared Layout & Perspective Rules
- Match the exact cozy retro 8-bit RPG 2D side/slightly-elevated interior/exterior perspective of `headquarters-day.png` and `headquarters-night.png`.
- **Reserved Mochi & HUD Zone**: Keep lower-center floor (`x: 95..225`, `y: 115..170`) uncluttered so Mochi (`32×32` to `64×40`) and HTML HUD elements sit naturally on top.
- **Strict Negative Rules**: NO cat/mascot, NO text, NO letters, NO numbers, NO UI panels, NO watermark, NO smooth gradients, NO antialiasing, NO decorative outer frame/bezel.
- **Incoming drop-zone**: Save as `env-<name>.png` in `assets/pixel-art/incoming/` and run `python3 assets/pixel-art/tools/process_assets.py import`.

### 1. `data-center.png` (`env-data-center`)
- **Target Path**: `assets/pixel-art/environments/data-center.png` (`320×180`)
- **Compatible Animated Layers**: `envanim-server-lights`, `envanim-cooling-fans`
- **Ready-to-Copy Gemini Prompt**:
> Original 16:9 retro 8-bit Game Boy Color RPG pixel-art game environment background: a retro corporate Data Center server aisle. View down a symmetrical raised-tile server corridor with towering chunky dark-olive (#30372B / #4E5B45) retro server racks lining the left and right walls, cable bundles overhead, and static dark muted LED slots and fan grilles (leave lights/fans dim and static so separate animated sprite layers can be placed on top). Generous open gray-green tiled floor in the lower-center foreground for a 32x32 cat sprite and HUD overlays. Strictly use TokenCat's muted retro palette (#30372B, #1C2119, #EDEBD6, #BBCB9D, #77915C, #9DBFCC, #B96F64, #D6B963, #A395BB). Authentic low-resolution 320x180 pixel art, crisp hard pixel edges, NO cat, NO characters, NO text, NO numbers, NO UI, NO outer border, NO gradients, NO antialiasing.

### 2. `dry-lake.png` (`env-dry-lake`)
- **Target Path**: `assets/pixel-art/environments/dry-lake.png` (`320×180`)
- **Compatible Animated Layers**: `envanim-water-ripples`
- **Ready-to-Copy Gemini Prompt**:
> Original 16:9 retro 8-bit Game Boy Color RPG pixel-art game environment background: a satirical Dry Lakebed drained by AI data centers. Wide cracked warm-paper (#EDEBD6 / #D6D2BC) dry lakebed filling the foreground with generous open negative space in the lower-center for a 32x32 cat sprite, a small shrinking shallow water-blue (#9DBFCC) puddle off to the right, a tiny stranded wooden rowboat on the left, and distant chunky retro cooling towers and pale horizon clouds under a muted water-blue sky. Strictly use TokenCat's muted retro palette (#30372B, #EDEBD6, #BBCB9D, #77915C, #9DBFCC, #B96F64, #D6B963, #A395BB). Authentic low-resolution 320x180 pixel art, crisp hard pixel edges, NO cat, NO characters, NO text, NO numbers, NO UI, NO outer border, NO gradients, NO antialiasing.

### 3. `hall-of-shame.png` (`env-hall-of-shame`)
- **Target Path**: `assets/pixel-art/environments/hall-of-shame.png` (`320×180`)
- **Compatible Animated Layers**: `envanim-arena-sparkles`
- **Ready-to-Copy Gemini Prompt**:
> Original 16:9 retro 8-bit Game Boy Color RPG pixel-art game environment background: a satirical Hall of Shame museum gallery. Cozy slightly moody interior hall with olive-and-purple walls (#4E5B45 / #6F6287), empty crooked golden pixel picture frames along the back wall, muted damage-red (#B96F64) velvet stanchion ropes on brass posts, subtle blocky spotlight triangles from ceiling lamps, and a clean checkered warm-paper/olive floor with generous open space in the lower-center for a 32x32 cat sprite and HTML overlays. Strictly use TokenCat's muted retro palette (#30372B, #1C2119, #EDEBD6, #BBCB9D, #77915C, #9DBFCC, #B96F64, #D6B963, #A395BB). Authentic low-resolution 320x180 pixel art, crisp hard pixel edges, NO cat, NO characters, NO text, NO letters, NO UI, NO outer border, NO gradients, NO antialiasing.

### 4. `achievement-museum.png` (`env-achievement-museum`)
- **Target Path**: `assets/pixel-art/environments/achievement-museum.png` (`320×180`)
- **Compatible Animated Layers**: `envanim-arena-sparkles`
- **Ready-to-Copy Gemini Prompt**:
> Original 16:9 retro 8-bit Game Boy Color RPG pixel-art game environment background: a cozy grand Achievement Museum trophy hall. Warm paper (#EDEBD6) and forest-green (#77915C) paneled walls with tall arched daytime windows letting in pale blue sky (#9DBFCC), wooden display pedestals with gold (#D6B963) trim along the back wall (empty tops ready for UI trophy badges), a muted damage-red (#B96F64) runner carpet down the center, and generous open lower-center floor space for a 32x32 cat sprite. Strictly use TokenCat's muted retro palette (#30372B, #EDEBD6, #BBCB9D, #77915C, #9DBFCC, #B96F64, #D6B963, #A395BB). Authentic low-resolution 320x180 pixel art, crisp hard pixel edges, NO cat, NO characters, NO text, NO numbers, NO UI, NO outer border, NO gradients, NO antialiasing.

---

## Part 2 — Original Provider Faction Crests (`32×32`, Transparent PNG)

**Strict Originality Rule**: All 6 icons are playful fantasy RPG heraldic crests. **NEVER imitate, trace, or resemble official provider logos or trademarks.**
Save each as `faction-<slug>.png` in `assets/pixel-art/incoming/` on flat `#FF00FF` magenta background and run `process_assets.py import`.

| Provider Inspiration | Faction Name | Incoming Filename | Target Path | Ready-to-Copy Gemini Prompt (32×32-grid, flat `#FF00FF` magenta bg, 1px `#30372B` outline, NO text, NO official logos) |
|---|---|---|---|---|
| ChatGPT | **The People's Republic of GPT** | `faction-peoples-republic-of-gpt.png` | `assets/pixel-art/factions/peoples-republic-of-gpt.png` | Original retro 8-bit 32x32-grid fantasy RPG heraldic crest: a forest-green (#77915C) and game-green (#BBCB9D) laurel-wreath shield with a tiny golden (#D6B963) 5-point pixel star and miniature brass cogwheel at center. Crisp 1px dark olive-black (#30372B) outline, solid flat #FF00FF magenta background, NO text, NO official logos, NO gradients, NO drop shadow. |
| Claude | **The Church of Anthropic** | `faction-church-of-anthropic.png` | `assets/pixel-art/factions/church-of-anthropic.png` | Original retro 8-bit 32x32-grid fantasy RPG heraldic crest: a warm-paper (#EDEBD6) and gold (#D6B963) gothic stained-glass arch emblem with a small glowing pixel lantern hanging in the center and muted terracotta-red (#B96F64) trim. Crisp 1px dark olive-black (#30372B) outline, solid flat #FF00FF magenta background, NO text, NO official logos, NO gradients, NO drop shadow. |
| Claude Code | **The Order of Technical Debt** | `faction-order-of-technical-debt.png` | `assets/pixel-art/factions/order-of-technical-debt.png` | Original retro 8-bit 32x32-grid fantasy RPG heraldic crest: a dark-olive (#4E5B45) kite shield displaying stacked warm-paper (#EDEBD6) parchment scrolls crossed behind a tiny cracked golden (#D6B963) pixel hourglass. Crisp 1px dark olive-black (#30372B) outline, solid flat #FF00FF magenta background, NO text, NO official logos, NO gradients, NO drop shadow. |
| Codex | **The Autonomous Republic** | `faction-autonomous-republic.png` | `assets/pixel-art/factions/autonomous-republic.png` | Original retro 8-bit 32x32-grid fantasy RPG heraldic crest: a pointed forest-green (#77915C) guild banner featuring a crisp water-blue (#9DBFCC) pixel compass rose over a golden (#D6B963) clockwork gear. Crisp 1px dark olive-black (#30372B) outline, solid flat #FF00FF magenta background, NO text, NO official logos, NO gradients, NO drop shadow. |
| Antigravity | **The Anti-Newton Society** | `faction-anti-newton-society.png` | `assets/pixel-art/factions/anti-newton-society.png` | Original retro 8-bit 32x32-grid fantasy RPG heraldic crest: an upside-down floating pixel red apple (#B96F64) with a tiny green leaf (#BBCB9D) hovering weightlessly above a rare-purple (#A395BB) orbital ring and golden star glint. Crisp 1px dark olive-black (#30372B) outline, solid flat #FF00FF magenta background, NO text, NO official logos, NO gradients, NO drop shadow. |
| Gemini | **The Twin Kingdom** | `faction-twin-kingdom.png` | `assets/pixel-art/factions/twin-kingdom.png` | Original retro 8-bit 32x32-grid fantasy RPG heraldic crest: a miniature golden (#D6B963) pixel royal crown centered above twin symmetrical water-blue (#9DBFCC) and rare-purple (#A395BB) heraldic pennants. Crisp 1px dark olive-black (#30372B) outline, solid flat #FF00FF magenta background, NO text, NO official logos, NO gradients, NO drop shadow. |

---

## Part 3 — Separate Environmental Animation Layers (GIF-First, Transparent Sprite Sheets)

Do **not** flatten these into static backgrounds. Generate each as a short seamless looping GIF in Gemini, drop into `assets/pixel-art/incoming/` using the exact incoming filename, and run `process_assets.py import`.

### 1. `server-lights` (`envanim-server-lights.gif` → `128×32`, 4f @ 4 FPS, `loop`)
- **Mounts onto**: `data-center.png`, `headquarters-night.png`
- **Ready-to-Copy Gemini GIF Prompt**:
> Seamless 4-frame retro 8-bit 32x32-grid pixel-art animated GIF of a vertical column of retro server rack LED status lights blinking in sequence: alternating game-green (#BBCB9D), gold (#D6B963), and damage-red (#B96F64) 2x2 pixel LEDs mounted on a thin dark-olive (#30372B) strip. Solid flat #FF00FF magenta background, hard pixel edges only, no soft glow bloom, no gradients, no antialiasing, no text.

### 2. `cooling-fans` (`envanim-cooling-fans.gif` → `128×32`, 4f @ 8 FPS, `loop`)
- **Mounts onto**: `data-center.png`, `headquarters-day.png`, `headquarters-night.png`
- **Ready-to-Copy Gemini GIF Prompt**:
> Seamless 4-frame retro 8-bit 32x32-grid pixel-art animated GIF of a square retro industrial cooling fan grille with forest-green (#77915C) and dark-olive (#30372B) blades rotating smoothly 360 degrees in 4 crisp 8-bit pixel steps. Solid flat #FF00FF magenta background, hard pixel edges only, no motion blur, no gradients, no antialiasing, no text.

### 3. `water-ripples` (`envanim-water-ripples.gif` → `128×16`, 4f @ 4 FPS, `loop`)
- **Mounts onto**: `dry-lake.png`
- **Ready-to-Copy Gemini GIF Prompt**:
> Seamless 4-frame retro 8-bit pixel-art animated GIF of flat top-down concentric oval water ripples gently expanding outward on a shallow puddle, drawn with crisp 1-pixel water-blue (#9DBFCC), deep-water (#5C7D8C), and warm-paper (#EDEBD6) highlight pixels. Solid flat #FF00FF magenta background, hard pixel edges only, no gradients, no antialiasing, no text.

### 4. `arena-sparkles` (`envanim-arena-sparkles.gif` → `128×32`, 4f @ 6 FPS, `loop`)
- **Mounts onto**: `achievement-museum.png`, `hall-of-shame.png`
- **Ready-to-Copy Gemini GIF Prompt**:
> Seamless 4-frame retro 8-bit 32x32-grid pixel-art animated GIF of a gentle cluster of 4-point pixel trophy sparkles and floating dust motes twinkling (expanding from 1px dot to 4-point cross and fading back) in gold (#D6B963), warm ivory (#FAF8EE), and rare-purple (#A395BB). Solid flat #FF00FF magenta background, hard pixel edges only, no soft glow, no gradients, no antialiasing, no text.
