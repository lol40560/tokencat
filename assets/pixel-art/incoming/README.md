# TokenCat Incoming Assets Drop-Zone

Place manually downloaded PNGs, JPGs, and animated GIFs from the Gemini web app into this folder.

## Naming Conventions

| Prefix / Pattern | Asset Type | Output Location | Native Size |
|---|---|---|---|
| `cat-<name>.gif` | Mascot animation (GIF-first) | `assets/pixel-art/sprites/cat-<name>.png` + individual frames + preview GIF | `32*N x 32` |
| `envanim-<name>.gif` | Environmental animation layer | `assets/pixel-art/environments/animations/<name>.png` + frames + preview GIF | `32*N x 32` |
| `env-<name>.png` | Static environment background | `assets/pixel-art/environments/<name>.png` | `320x180` |
| `item-<name>.png` | Item icon | `assets/pixel-art/items/<name>.png` | `16x16` |
| `ach-<name>.png` | Achievement icon | `assets/pixel-art/achievements/<name>.png` | `32x32` |
| `faction-<name>.png` | Provider faction crest | `assets/pixel-art/factions/<name>.png` | `32x32` |
| `cosmetic-<name>.png` | Wearable / room decoration | `assets/pixel-art/cosmetics/<name>.png` | `32x32` |

## Import Command

```bash
python3 assets/pixel-art/tools/process_assets.py import
```

- Approved production assets are **never overwritten** unless you explicitly pass `--force`.
- Original incoming GIFs and PNGs are preserved under `assets/pixel-art/raw/incoming_originals/`.
- Assets with baseline drift, size variance (>25%), or silhouette jumps (IoU < 0.45) are automatically flagged `needs_manual_review` in `assets/pixel-art/manifest.json`.
- Validate all production assets anytime with:

```bash
python3 assets/pixel-art/tools/process_assets.py validate
```
