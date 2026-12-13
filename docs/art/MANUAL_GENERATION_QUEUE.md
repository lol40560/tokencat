# TokenCat Manual Generation Queue (Gemini Consumer Web App)

Use this queue for human-assisted generation in the Gemini consumer web app. Drop downloaded files into `assets/pixel-art/incoming/` using the exact **Target filename** below, then run:

```bash
python3 assets/pixel-art/tools/process_assets.py import
```

Always attach the **Required reference image** (`assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`) whenever generating mascot sprites or mascot achievements.

---

## P0 — Finish Vertical Slice (Immediate)

### 1. `ach-completely-cooked`
- **Asset ID**: `ach-completely-cooked`
- **Priority**: P0 (Blocked on Antigravity 429 quota)
- **Required reference image**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Expected output format**: PNG (or JPG on flat `#FF00FF` magenta background)
- **Target dimensions**: `32x32` native pixels (transparent)
- **Expected animation behavior**: Static icon (`none`)
- **Target filename**: `ach-completely-cooked.png` (drop into `assets/pixel-art/incoming/`)
- **Destination directory**: `assets/pixel-art/achievements/`
- **Quality acceptance criteria**: Matches TokenCat silhouette/face exactly; deadpan expression surrounded by crisp red (`#B96F64`) and gold (`#D6B963`) pixel flames; 1px `#30372B` outline; zero text, zero badge border, clean transparent edges after import.
- **Exact generation prompt**:
> Using the exact white pixel-art cat mascot from the attached reference image, generate a single original retro 8-bit 32x32-grid pixel-art achievement icon. Subject: TokenCat sitting deadpan and unbothered in the center, surrounded by stylized retro 8-bit pixel flames in muted red (#B96F64) and gold (#D6B963). Keep dark olive-black 1px outlines (#30372B), ivory-white fur (#FAF8EE), and pink inner ears (#E5A9A9). Place centered with generous margin on a completely flat solid bright magenta (#FF00FF) background. Hard pixel edges only, no gradients, no antialiasing, no text, no letters, no border, no drop shadow.

---

## P1 — Core Interactive Mascot Animations (GIF-First)

Generate these as **short seamless looping GIFs** in Gemini using `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg` as reference. Full prompt pack for all 12 mascot animations is in `docs/art/GEMINI_GIF_PROMPTS.md`.

### 2. `cat-blink`
- **Asset ID**: `cat-blink`
- **Priority**: P1
- **Required reference image**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Expected output format**: Animated GIF (flat `#FF00FF` magenta background)
- **Target dimensions**: `128x32` sprite sheet (`4` frames of `32x32`)
- **Expected animation behavior**: 4 frames @ 8 FPS, occasional blink (`occasional`)
- **Target filename**: `cat-blink.gif` (drop into `assets/pixel-art/incoming/`)
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: Identical body position and baseline across all 4 frames; only eyes close to horizontal 1px dark lines and reopen cleanly; zero body drift.
- **Exact generation prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a short seamless 4-frame retro 8-bit pixel-art animated GIF of the cat blinking deadpan. Keep the cat completely still in the exact same position and scale on a solid flat bright magenta (#FF00FF) background: eyes open, half-closed, closed horizontal pixel lines, back to open. Crisp 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), ivory fur (#FAF8EE), pink inner ears (#E5A9A9). No camera movement, no gradients, no antialiasing, no text, no ground shadow.

### 3. `cat-walk`
- **Asset ID**: `cat-walk`
- **Priority**: P1
- **Required reference image**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg` + `assets/pixel-art/raw/reference/mascot_reference_raw.jpg`
- **Expected output format**: Animated GIF (flat `#FF00FF` magenta background)
- **Target dimensions**: `256x32` sprite sheet (`8` frames of `32x32`)
- **Expected animation behavior**: 8 frames @ 8 FPS, seamless walk cycle (`loop`)
- **Target filename**: `cat-walk.gif` (drop into `assets/pixel-art/incoming/`)
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: Side-profile right-facing walk in place; consistent head size and baseline; alternating paws and subtle tail bob; IoU >= 0.45 between adjacent frames.
- **Exact generation prompt**:
> Using the exact white pixel-art cat side-view from the attached reference images, create a seamless 8-frame retro 8-bit pixel-art walk-cycle animated GIF of the cat walking in place facing right. Keep identical proportions, pixel size, and baseline on a solid flat bright magenta (#FF00FF) background. Crisp 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), ivory fur (#FAF8EE), pink inner ears (#E5A9A9). No background scrolling, no gradients, no antialiasing, no text, no ground shadow.

### 4. `cat-cooked`
- **Asset ID**: `cat-cooked`
- **Priority**: P1
- **Required reference image**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Expected output format**: Animated GIF (flat `#FF00FF` magenta background)
- **Target dimensions**: `192x32` sprite sheet (`6` frames of `32x32`)
- **Expected animation behavior**: 6 frames @ 8 FPS, seamless loop (`loop`)
- **Target filename**: `cat-cooked.gif` (drop into `assets/pixel-art/incoming/`)
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: TokenCat stays deadpan while red/gold pixel flames flicker behind/around it; consistent baseline and silhouette.
- **Exact generation prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a seamless 6-frame retro 8-bit pixel-art animated GIF of TokenCat looking completely deadpan while small red (#B96F64) and gold (#D6B963) pixel flames flicker around it ("this is fine" energy). Keep the cat centered on a solid flat bright magenta (#FF00FF) background with identical baseline and 32x32 pixel-art grid. Dark olive-black 1px outline (#30372B), no gradients, no antialiasing, no text, no ground shadow.

### 5. `cat-error`
- **Asset ID**: `cat-error`
- **Priority**: P1
- **Required reference image**: `assets/pixel-art/raw/mascot/mascot_idle_raw.jpg`
- **Expected output format**: Animated GIF (flat `#FF00FF` magenta background)
- **Target dimensions**: `192x32` sprite sheet (`6` frames of `32x32`)
- **Expected animation behavior**: 6 frames @ 8 FPS, plays once (`once`)
- **Target filename**: `cat-error.gif` (drop into `assets/pixel-art/incoming/`)
- **Destination directory**: `assets/pixel-art/sprites/`
- **Quality acceptance criteria**: Quick glitch-shake / red exclamation spark above head; returns cleanly to neutral baseline.
- **Exact generation prompt**:
> Using the exact white pixel-art cat from the attached reference image, create a 6-frame retro 8-bit pixel-art animated GIF of TokenCat experiencing a brief system error: tiny horizontal 1-pixel glitch shiver, brief X-eyes flash, and a small red (#B96F64) pixel spark/exclamation icon above its head before settling back. Solid flat bright magenta (#FF00FF) background, 32x32 pixel-art grid, dark olive-black 1px outline (#30372B), no text letters, no gradients, no antialiasing.

---

## P2 — Living World Environmental Animations & Remaining Batches

- See `docs/art/GEMINI_GIF_PROMPTS.md` for all remaining **Mascot Animations** (`sleeping`, `confused`, `celebrating`, `touch-grass`, `philosophical`, `crying`, `sunglasses`, `ghost`, `robot`, `server-admin`) and all **15 Environmental Animation Layers** (`server-leds`, `gpu-fan`, `monitor-flicker`, `falling-water-droplets`, `water-ripples`, `moving-clouds`, `twinkling-stars`, `shooting-stars`, `falling-rain`, `swaying-plants`, `rising-smoke`, `fireplace`, `coin-rotation`, `pixel-confetti`, `achievement-sparkles`).
- See `docs/art/GEMINI_IMAGE_PROMPTS.md` for remaining **Environments (8)**, **Items (18)**, **Achievements (12)**, **Provider Factions (12)**, **Cosmetics (16)**, and **Brand Assets (8)**.
