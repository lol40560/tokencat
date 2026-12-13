# TokenCat Pixel Art Design System (Canonical Lock — Mochi)

## 1. Canonical Mascot Reference — Mochi

- **Canonical Mascot Name**: **Mochi**
- **Preserved Original Reference**: `assets/pixel-art/reference/canonical_mascot_reference_original.jpg`
- **Production 4-View Sheet**: `assets/pixel-art/reference/mascot_reference.png` (`128×32`, 4× `32×32` transparent)
- **Production Master Idle**: `assets/pixel-art/mascot/mascot_idle.png` (`32×32`, transparent)
- **Production Base Body (Unaccessorized)**: `assets/pixel-art/mascot/mascot_idle_base.png` (`32×32`, transparent)
- **Production Dialogue Portrait**: `assets/pixel-art/mascot/mascot_portrait.png` (`64×64`, transparent)
- **Production Mini Icon**: `assets/pixel-art/mascot/mascot_icon.png` (`16×16`, transparent)

### Locked Character Traits (Do Not Redesign)
1. **Fur**: White / warm ivory (`#EDEBD6` / `#FAF8EE`) with subtle sage-cream shading (`#BBCB9D`) along cheeks, neck, paws, and tail underside.
2. **Outline**: Crisp 1-pixel dark olive-black (`#30372B`) exterior outline.
3. **Eyes**: **Half-lidded deadpan eyes** (horizontal 1px top eyelid overhang over dark pupil) — core personality signature.
4. **Mouth/Nose**: Minimal centered inverted-T (`┴`) dark pixel cat nose/mouth.
5. **Ears**: Small triangular ears with muted rose/pink inner ears (`#B96F64` / `#E5A9A9`).
6. **Silhouette & Proportions**: Oversized rounded head (~60% of height), compact rounded body, stubby paws, short curled upright tail.
7. **Official Default Cosmetics**:
   - **Purple collar** (`#A395BB` / `#6F6287`) — `assets/pixel-art/cosmetics/wearables/collar-purple.png`
   - **Golden bell** (`#D6B963` / `#9F833B` / `#FAF8EE` highlight) — `assets/pixel-art/cosmetics/wearables/bell-gold.png`

---

## 2. Modular Cosmetic Layering Architecture

Every mascot sprite and wearable overlay shares the **exact same `32×32` coordinate frame** with bottom-center anchor `{ "x": 16, "y": 31 }` (1px bottom breathing margin):

| Render Order (Z-Index) | Layer Slot | Default Asset | Replaceable? |
|---:|---|---|---|
| 0 | `body_base` | `assets/pixel-art/mascot/mascot_idle_base.png` | No (canonical base) |
| 1 | `neck_collar` | `assets/pixel-art/cosmetics/wearables/collar-purple.png` | Yes (default equipped) |
| 2 | `neck_charm` | `assets/pixel-art/cosmetics/wearables/bell-gold.png` | Yes (default equipped) |
| 3 | `body_outfit` | *(optional hoodie, corporate tie, spacesuit)* | Yes |
| 4 | `face_eyewear` | *(optional sunglasses)* | Yes |
| 5 | `headgear` | *(optional wizard hat, crown, tin foil hat, headphones)* | Yes |
| 6 | `held_prop` | *(optional water bottle, tiny laptop, golden GPU, newspaper)* | Yes |

Composite any combination deterministically via:
```bash
python3 assets/pixel-art/tools/process_assets.py layer \
  assets/pixel-art/mascot/mascot_idle_base.png \
  assets/pixel-art/cosmetics/wearables/collar-purple.png \
  assets/pixel-art/cosmetics/wearables/bell-gold.png \
  --out preview_composed.png
```

---

## 3. Official Restricted 17-Color Palette

| Token | Hex | Role |
|---|---|---|
| `dark_outline` | `#30372B` | 1px pixel outlines, eyes, mouth |
| `warm_paper` | `#EDEBD6` | Canonical TokenCat fur base, paper surfaces |
| `game_green` | `#BBCB9D` | Subtle fur shadow, retro screen glow, grass |
| `forest_green` | `#77915C` | Foliage, GPUs, deeper greens |
| `water_blue` | `#9DBFCC` | Water droplets, canonical reference backdrop |
| `damage_red` | `#B96F64` | Inner ear rose, flames, errors, alerts |
| `gold` | `#D6B963` | Official golden bell, coins, trophies, lamp glow |
| `rare_purple` | `#A395BB` | Official purple collar, token crystals, brains |
| `ivory_fur` | `#FAF8EE` | Specular bell highlight, bright fur highlights |
| `fur_shadow` | `#D6D2BC` | Secondary warm shadow |
| `ear_pink` | `#E5A9A9` | Upper inner ear pink highlight |
| `deep_olive` | `#4E5B45` | Mid-dark shadow |
| `night_ink` | `#1C2119` | Nighttime sky & deep darks |
| `deep_water` | `#5C7D8C` | Water shadow |
| `deep_red` | `#884A41` | Deep red shadow |
| `deep_gold` | `#9F833B` | Golden bell underside shadow |
| `deep_purple` | `#6F6287` | Purple collar shadow |

---

## 4. GIF-First Manual Import Workflow

1. Attach **`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`** in Gemini.
2. Copy a prompt from `docs/art/MANUAL_GENERATION_QUEUE.md` or `docs/art/GEMINI_GIF_PROMPTS.md`.
3. Download the generated GIF (either on `#9DBFCC` blue or `#FF00FF` magenta backdrop — `process_assets.py` automatically strips both, including soft paw shadows!).
4. Drop the file into `assets/pixel-art/incoming/` using its exact target filename (e.g. `cat-idle.gif`, `cat-walk.gif`).
5. Run:
   ```bash
   python3 assets/pixel-art/tools/process_assets.py import
   ```
   *(Pass `--force` only when intentionally replacing an existing production sprite.)*
