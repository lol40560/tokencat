# TokenCat — Engineering Art Integration Handoff (Canonical Mascot: Mochi)

This document bridges the TokenCat pixel-art asset package (`art/pixel-asset-pack-v1`) with Codex's Milestones 0–2 implementation (dashboard, 13-state animation engine, and Sprite Lab) without modifying application source code or redesigning engineering architecture.

---

## 1. Canonical Character Reference — Mochi

- **Canonical Mascot Name**: **Mochi**
- **Original Untouched Reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Production 4-View Reference Sheet**: `assets/pixel-art/reference/mascot_reference.png` (`128×32`, 4× `32×32` transparent)
- **Visual Identity Lock**: White/warm-ivory fur (`#EDEBD6` / `#FAF8EE`), subtle sage-cream shading (`#BBCB9D`), 1px dark olive-black outline (`#30372B`), **half-lidded deadpan eyes**, minimal inverted-T mouth, rose/pink inner ears (`#B96F64` / `#E5A9A9`), **purple collar (`#A395BB`)**, and **golden bell (`#D6B963`)**.
- **Design Rule**: Never mix `legacy` pre-canonical sprites (which lacked half-lidded eyes and the purple collar/golden bell) with canonical Mochi sprites in live UI.

---

## 2. Production Asset Paths & Specifications

All sprites use crisp nearest-neighbor pixel art (`image-rendering: pixelated;`), binary alpha transparency (0 or 255), and the restricted 17-color TokenCat palette.

### Canonical Mascot & Modular Default Cosmetics (Ready Now)

| Asset ID | Production Path | Dimensions | Frames | Anchor (`x, y`) | Layer Slot / Z-Index | Status |
|---|---|---:|---:|---|---|---|
| `mascot_idle` | `assets/pixel-art/mascot/mascot_idle.png` | `32×32` | 1 | `(16, 31)` | Composed default Mochi | `canonical_approved` |
| `mascot_idle_base` | `assets/pixel-art/mascot/mascot_idle_base.png` | `32×32` | 1 | `(16, 31)` | `body_base` (`z=0`) | `canonical_approved` |
| `cosmetic-collar-purple` | `assets/pixel-art/cosmetics/wearables/collar-purple.png` | `32×32` | 1 | `(16, 31)` | `neck_collar` (`z=1`, default) | `canonical_approved` |
| `cosmetic-bell-gold` | `assets/pixel-art/cosmetics/wearables/bell-gold.png` | `32×32` | 1 | `(16, 31)` | `neck_charm` (`z=2`, default) | `canonical_approved` |
| `mascot_portrait` | `assets/pixel-art/mascot/mascot_portrait.png` | `64×64` | 1 | `(32, 64)` | Dialogue / profile bust | `canonical_approved` |
| `mascot_icon` | `assets/pixel-art/mascot/mascot_icon.png` | `16×16` | 1 | `(8, 8)` | Favicon / compact badge | `canonical_approved` |
| `mascot_reference` | `assets/pixel-art/reference/mascot_reference.png` | `128×32` | 4 | `(16, 31)` | Front / Left / Back / 3/4 | `canonical_approved` |

### Environments, Items & Achievements (Compatible — Preserved & Ready Now)

| Placeholder Equivalent | Asset ID | Production Path | Dimensions | Transparency | Status |
|---|---|---|---:|---|---|
| `room.png` (day) | `headquarters-day` | `assets/pixel-art/environments/headquarters-day.png` | `320×180` | Opaque | `production_ready` |
| `room.png` (night) | `headquarters-night` | `assets/pixel-art/environments/headquarters-night.png` | `320×180` | Opaque | `production_ready` |
| `items.png` (water) | `item-water-drop` | `assets/pixel-art/items/water-drop.png` | `16×16` | Transparent | `production_ready` |
| `items.png` (GPU) | `item-gpu` | `assets/pixel-art/items/gpu.png` | `16×16` | Transparent | `production_ready` |
| Achievement | `ach-independent-thought` | `assets/pixel-art/achievements/independent-thought.png` | `32×32` | Transparent | `production_ready` |
| Achievement | `ach-tokenmaxxer` | `assets/pixel-art/achievements/tokenmaxxer.png` | `32×32` | Transparent | `production_ready` |
| Achievement | `ach-hydrological-liability` | `assets/pixel-art/achievements/hydrological-liability.png` | `32×32` | Transparent | `production_ready` |

---

## 3. Complete 13-State Mascot Animation Mapping (Codex Engine — 13 / 13 READY)

All **13 / 13** canonical Mochi states expected by Codex are now **`canonical_approved` and ready for immediate integration** in both the web dashboard and browser extension!

> **IMPORTANT MANIFEST SCHEMA NOTICE FOR ENGINEERING (`v1.0.0-canonical-mochi-pack`)**:
> To preserve Mochi's exact ~28px visual height without blindly shrinking wider/taller scenes (grass, smoking CRT computer, confetti jump, `?`, sleep bubbles, thought cloud), `state_mappings[state]` now includes explicit **`frame_width`**, **`frame_height`**, and **`anchor_position`** fields (matching `assets[]`).
> **Integration rule**: Always read `frame_width`, `frame_height`, and `anchor_position` dynamically from `manifest.json` rather than hardcoding `32×32`, and align each sprite by its bottom-center `anchor_position` (`x = frame_width / 2`, `y = frame_height - 1`) so transitions across all 13 states stay 100% locked to the exact same floor baseline with zero scale jump!

| # | Engine State | Target Sprite Sheet Path | Frame Size | Sheet Size | Frames | Frame Duration | FPS | Loop Behavior | Anchor `(x, y)` | Status |
|---:|---|---|---:|---:|---:|---:|---:|---|---|---|
| 1 | `idle` | `assets/pixel-art/sprites/cat-idle.png` | `32×32` | `128×32` | 4 | `250 ms` | 4 | `loop` | `(16, 31)` | **`canonical_approved` (READY)** |
| 2 | `blink` | `assets/pixel-art/sprites/cat-blink.png` | `32×32` | `128×32` | 4 | `125 ms` | 8 | `occasional` | `(16, 31)` | **`canonical_approved` (READY)** |
| 3 | `walk` | `assets/pixel-art/sprites/cat-walk.png` | `32×32` | `256×32` | 8 | `125 ms` | 8 | `loop` | `(16, 31)` | **`canonical_approved` (READY)** |
| 4 | `coding` | `assets/pixel-art/sprites/cat-coding.png` | `32×32` | `192×32` | 6 | `125 ms` | 8 | `loop` | `(16, 31)` | **`canonical_approved` (READY)** |
| 5 | `drinking` | `assets/pixel-art/sprites/cat-drinking.png` | `32×32` | `192×32` | 6 | `167 ms` | 6 | `loop` | `(16, 31)` | **`canonical_approved` (READY)** |
| 6 | `sleeping` | `assets/pixel-art/sprites/cat-sleeping.png` | `48×32` | `192×32` | 4 | `333 ms` | 3 | `loop` | `(24, 31)` | **`canonical_approved` (READY)** |
| 7 | `crying` | `assets/pixel-art/sprites/cat-crying.png` | `32×32` | `128×32` | 4 | `167 ms` | 6 | `loop` | `(16, 31)` | **`canonical_approved` (READY)** |
| 8 | `confused` | `assets/pixel-art/sprites/cat-confused.png` | `40×40` | `160×40` | 4 | `250 ms` | 4 | `loop` | `(20, 39)` | **`canonical_approved` (READY)** |
| 9 | `celebrating` | `assets/pixel-art/sprites/cat-celebrating.png` | `48×48` | `288×48` | 6 | `100 ms` | 10 | `once` | `(24, 47)` | **`canonical_approved` (READY)** |
| 10 | `cooked` | `assets/pixel-art/sprites/cat-cooked.png` | `32×32` | `192×32` | 6 | `125 ms` | 8 | `loop` | `(16, 31)` | **`canonical_approved` (READY)** |
| 11 | `touch-grass` | `assets/pixel-art/sprites/cat-touch-grass.png` | `48×32` | `192×32` | 4 | `250 ms` | 4 | `loop` | `(24, 31)` | **`canonical_approved` (READY)** |
| 12 | `philosophical` | `assets/pixel-art/sprites/cat-philosophical.png` | `48×40` | `192×40` | 4 | `333 ms` | 3 | `loop` | `(24, 39)` | **`canonical_approved` (READY)** |
| 13 | `error` | `assets/pixel-art/sprites/cat-error.png` | `64×40` | `384×40` | 6 | `125 ms` | 8 | `once` | `(32, 39)` | **`canonical_approved` (READY)** |

### Browser Extension Popup & In-Page Companion Guidance
- All **13 / 13** approved canonical Mochi animations, `mascot_idle.png`, and `mascot_icon.png` (`16×16`) have been visually verified on both light (`#EDEBD6`) and dark (`#1C2119`) surfaces with zero chroma fringe.
- Recommended extension rendering sizes:
  - **Toolbar icon**: `assets/pixel-art/mascot/mascot_icon.png` (`16×16`, nearest-neighbor scaled to `32×32` / `48×48` / `128×128`)
  - **Popup / in-page companion**: render at integer `2×` (`64×64` for `32×32` frames, up to `128×80` for `cat-error`) with `image-rendering: pixelated` and bottom-center alignment (`bottom: 0; left: 50%; transform: translateX(-50%)`) so Mochi's feet remain pinned across variable-width prop states (`sleeping`, `touch-grass`, `celebrating`, `error`).

> **Extended / Optional States** (planned after the 13 core states, also `missing` awaiting manual Gemini GIFs): `sunglasses` (`128×32`, 4f @ 6 FPS, `once`), `ghost` (`128×32`, 4f @ 4 FPS, `loop`), `robot` (`128×32`, 4f @ 6 FPS, `loop`), `server-admin` (`128×32`, 4f @ 6 FPS, `loop`).

---

## 4. Environmental Background Mappings (`room.png` Replacement)

All backgrounds are native **`320×180`** (16:9) with generous lower-center negative space for Mochi (`32×32` scaled integer 2×–4×) and HTML HUD overlays.

| Room / Theme Key | Target Path | Dimensions | Status | Fallback |
|---|---|---:|---|---|
| `headquarters-day` (default `room.png`) | `assets/pixel-art/environments/headquarters-day.png` | `320×180` | `production_ready` | — |
| `headquarters-night` | `assets/pixel-art/environments/headquarters-night.png` | `320×180` | `production_ready` | — |
| `data-center` | `assets/pixel-art/environments/data-center.png` | `320×180` | **`production_ready` (v1.1)** | — |
| `dry-lake` | `assets/pixel-art/environments/dry-lake.png` | `320×180` | **`production_ready` (v1.1)** | — |
| `grass-field` | `assets/pixel-art/environments/grass-field.png` | `320×180` | `missing` | `headquarters-day.png` |
| `hall-of-shame` | `assets/pixel-art/environments/hall-of-shame.png` | `320×180` | **`production_ready` (v1.1)** | — |
| `achievement-museum` | `assets/pixel-art/environments/achievement-museum.png` | `320×180` | **`production_ready` (v1.1)** | — |
| `gpu-mines` | `assets/pixel-art/environments/gpu-mines.png` | `320×180` | `missing` | `headquarters-night.png` |
| `cyber-city` | `assets/pixel-art/environments/cyber-city.png` | `320×180` | `missing` | `headquarters-night.png` |
| `ai-apocalypse` | `assets/pixel-art/environments/ai-apocalypse.png` | `320×180` | `missing` | `headquarters-night.png` |

### Environmental Animation Overlay Placement Coordinates (Native `320×180` Scene Space)
All 4 v1.1 environmental animation layers are **`production_ready`** transparent sprite sheets (also recorded in `manifest.json` under `overlay_placements`):

| Layer Asset ID | Sheet Path | Frame Size | Frames / FPS | Target Environment | Mount `(x, y)` | Scale |
|---|---|---:|---|---|---|---:|
| `envanim-server-lights` | `assets/pixel-art/environments/animations/server-lights.png` | `32×32` | 4f @ 4 FPS (`loop`) | `data-center.png` | `(44, 48)` & `(244, 48)` | `1×` |
| `envanim-server-lights` | `assets/pixel-art/environments/animations/server-lights.png` | `32×32` | 4f @ 4 FPS (`loop`) | `headquarters-night.png` | `(22, 134)` | `0.5×` |
| `envanim-cooling-fans` | `assets/pixel-art/environments/animations/cooling-fans.png` | `32×32` | 4f @ 8 FPS (`loop`) | `data-center.png` | `(12, 42)` & `(276, 42)` | `1×` |
| `envanim-cooling-fans` | `assets/pixel-art/environments/animations/cooling-fans.png` | `32×32` | 4f @ 8 FPS (`loop`) | `headquarters-day/night.png` | `(26, 142)` | `0.5×` |
| `envanim-water-ripples` | `assets/pixel-art/environments/animations/water-ripples.png` | `32×16` | 4f @ 4 FPS (`loop`) | `dry-lake.png` | `(226, 80)` | `1×` |
| `envanim-arena-sparkles` | `assets/pixel-art/environments/animations/arena-sparkles.png` | `32×32` | 4f @ 6 FPS (`loop`) | `achievement-museum.png` | `(56, 78)` & `(232, 78)` | `1×` |
| `envanim-arena-sparkles` | `assets/pixel-art/environments/animations/arena-sparkles.png` | `32×32` | 4f @ 6 FPS (`loop`) | `hall-of-shame.png` | `(144, 40)` | `1×` |

---

## 5. Legacy Assets vs. Missing Assets

### Legacy Assets (Preserved in Repo — Do Not Load in Canonical Mode)
These 3 sprite sheets were generated prior to locking Mochi as the canonical mascot. They remain committed under `assets/pixel-art/sprites/` and `assets/pixel-art/raw/sprites/` for historical reference and Sprite Lab testing, and are explicitly tagged `"production_status": "legacy"` in `manifest.json`:
- `assets/pixel-art/sprites/cat-idle.png` (`legacy`)
- `assets/pixel-art/sprites/cat-coding.png` (`legacy`)
- `assets/pixel-art/sprites/cat-drinking.png` (`legacy`)

**Engineering rule**: Filter by `production_status === "canonical_approved" || production_status === "production_ready"` when loading live assets; never fall back from a missing canonical state to a `legacy` sprite sheet.

### Missing Assets Summary (Queued for Manual Gemini Generation)
- **P0**: `ach-completely-cooked.png` + canonical Mochi GIFs for `cat-idle.gif`, `cat-coding.gif`, `cat-drinking.gif`
- **P1**: Canonical Mochi GIFs for `cat-blink.gif`, `cat-walk.gif`, `cat-cooked.gif`, `cat-error.gif` + core environmental animations (`server-leds`, `gpu-fan`, `monitor-flicker`, `falling-water-droplets`)
- **P2/P3**: Remaining 10 mascot animations, 11 environmental animations, 8 environments, 18 items + packed `items.png` (`80×64`), 12 achievements + packed `achievements.png` (`128×128`), 12 provider faction crests, 16 extra cosmetics, and 8 brand assets. See `docs/art/MANUAL_GENERATION_QUEUE.md` and `docs/art/ASSET_TRACKER.md`.

---

## 6. Fallback Recommendations (Ship Immediately)

1. **Mascot animations**: For any state whose `production_status` is `"missing"` or `"legacy"`, render `assets/pixel-art/mascot/mascot_idle.png` (or compose `mascot_idle_base.png` + equipped wearables `collar-purple.png` + `bell-gold.png`). For `walk`, optionally slice View 2 (`x=32, y=0, w=32, h=32`) from `mascot_reference.png`.
2. **Environments**: Use `headquarters-day.png` as the default `room.png` and `headquarters-night.png` for dark/night mode.
3. **Items (`items.png` placeholder)**: Load individual icons (`assets/pixel-art/items/water-drop.png`, `assets/pixel-art/items/gpu.png`) directly by `asset_id` until the full 20-icon `80×64` atlas is packed.
4. **Crisp pixel rendering**: Always apply `image-rendering: pixelated` (CSS) / `ctx.imageSmoothingEnabled = false` (Canvas) and integer scaling (`2x`, `3x`, `4x`).

---

## 7. Manual GIF / PNG Import Instructions

When new Gemini-generated GIFs or PNGs are downloaded:
1. Place files into `assets/pixel-art/incoming/` using the naming prefixes in `assets/pixel-art/incoming/README.md` (e.g., `cat-idle.gif`, `cat-walk.gif`, `ach-completely-cooked.png`, `env-data-center.png`).
2. Run the deterministic import pipeline:
   ```bash
   python3 assets/pixel-art/tools/process_assets.py import
   # Pass --force only when replacing legacy pre-canonical sprites (e.g. cat-idle, cat-coding, cat-drinking)
   python3 assets/pixel-art/tools/process_assets.py import --force
   ```
3. Validate exact dimensions and manifest integrity:
   ```bash
   python3 assets/pixel-art/tools/process_assets.py validate
   ```

---

## 8. Manifest Schema & Example Integration

`assets/pixel-art/manifest.json` is the single source of truth for asset paths, frame timing, anchors, and canonical status.

### Schema Overview
```json
{
  "project": "TokenCat",
  "mascot_name": "Mochi",
  "version": "0.2.1-canonical-handoff",
  "canonical_reference": "assets/pixel-art/reference/canonical_mascot_reference_original.jpg",
  "palette": { "dark_outline": "#30372B", "...": "..." },
  "state_mappings": {
    "idle": {
      "asset_id": "cat-idle",
      "status": "legacy",
      "fallback_asset_id": "mascot_idle",
      "frame_count": 4,
      "fps": 4,
      "frame_duration_ms": 250,
      "loop": "loop"
    }
  },
  "assets": [
    {
      "asset_id": "mascot_idle",
      "filename": "assets/pixel-art/mascot/mascot_idle.png",
      "native_dimensions": "32x32",
      "frame_count": 1,
      "frame_width": 32,
      "frame_height": 32,
      "anchor_position": { "x": 16, "y": 31 },
      "fps": 0,
      "animation_duration_ms": 0,
      "loop_behavior": "none",
      "production_status": "canonical_approved"
    }
  ]
}
```

### Example TypeScript Integration (Drop-In Adapter for Codex)
```ts
import manifest from "../../assets/pixel-art/manifest.json";

type AssetEntry = (typeof manifest.assets)[number];
const ASSET_BY_ID = new Map<string, AssetEntry>(
  manifest.assets.map((a) => [a.asset_id, a])
);

const ALLOWED_STATUSES = new Set(["canonical_approved", "production_ready"]);

export function resolveMascotState(state: keyof typeof manifest.state_mappings) {
  const mapping = manifest.state_mappings[state];
  const candidate = ASSET_BY_ID.get(mapping.asset_id);

  if (candidate && ALLOWED_STATUSES.has(candidate.production_status)) {
    return {
      src: `/${candidate.filename}`,
      frameWidth: candidate.frame_width,
      frameHeight: candidate.frame_height,
      frameCount: candidate.frame_count,
      fps: candidate.fps || mapping.fps,
      frameDurationMs: mapping.frame_duration_ms,
      loop: mapping.loop,
      anchor: candidate.anchor_position,
      isFallback: false,
    };
  }

  // Safe canonical Mochi fallback (never mixes legacy sprites)
  const fallback = ASSET_BY_ID.get(mapping.fallback_asset_id)!;
  return {
    src: `/${fallback.filename}`,
    frameWidth: fallback.frame_width,
    frameHeight: fallback.frame_height,
    frameCount: 1,
    fps: 0,
    frameDurationMs: 0,
    loop: "none",
    anchor: fallback.anchor_position,
    isFallback: true,
  };
}

export function resolveEnvironment(theme: "day" | "night" = "day") {
  const id = theme === "night" ? "headquarters-night" : "headquarters-day";
  return `/${ASSET_BY_ID.get(id)!.filename}`;
}
```
