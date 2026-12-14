# TokenCat Pixel Art Validation Report — World Expansion v1.1 Complete (`42 / 42`)

- **Branch**: `art/world-expansion-v1`
- **Total Approved Production Assets**: **42 / 42 PASSED (0 Failed, 0 Legacy Active)**
  - **28** canonical v1.0 assets (incl. all **13 / 13** canonical Mochi animations + modular collar/bell layers)
  - **4** v1.1 static environments (`data-center`, `dry-lake`, `hall-of-shame`, `achievement-museum`)
  - **6** v1.1 original provider faction crests (`peoples-republic-of-gpt`, `church-of-anthropic`, `order-of-technical-debt`, `autonomous-republic`, `anti-newton-society`, `twin-kingdom`)
  - **4** v1.1 transparent environmental animation layers (`server-lights`, `cooling-fans`, `water-ripples`, `arena-sparkles`)
- **Contact Sheets**: `assets/pixel-art/contact-sheet.png` (v1.0) & `assets/pixel-art/contact-sheet-v1.1.png` (v1.1)

## v1.1 Environmental Animation Layers — Format, Frame & Visual QA

| Asset ID | Incoming GIF (Downloads) | Sampled BG RGB | Magic Sig | Raw → Prod (Distinct) | Frame Size | Sheet Size | FPS / Loop | Status |
|---|---|---|---:|---:|---:|---:|---|---|
| `envanim-arena-sparkles` | `Gemini_Generated_Gif_hgnsu6*.gif` | `[207, 89, 166]` | `GIF` | `30 → 4` (4) | `32×32` | `128×32` | `6 FPS` / `loop` | `production_ready` |
| `envanim-water-ripples` | `Gemini_Generated_Gif_4frf0x*.gif` | `[211, 83, 170]` | `GIF` | `30 → 4` (4) | `32×16` | `128×16` | `4 FPS` / `loop` | `production_ready` |
| `envanim-cooling-fans` | `Gemini_Generated_Gif_x5syzh*.gif` | `[219, 79, 175]` | `GIF` | `30 → 4` (4) | `32×32` | `128×32` | `8 FPS` / `loop` | `production_ready` |
| `envanim-server-lights` | `Gemini_Generated_Gif_jf8jg3*.gif` | `[222, 75, 187]` | `GIF` | `30 → 4` (4) | `32×32` | `128×32` | `4 FPS` / `loop` | `production_ready` |

## Visual QA Highlights
1. **Sampled rose-magenta background keying**: Sampled each GIF's exact corner RGB (`[207..222, 75..89, 166..187]`) rather than assuming `#FF00FF`, clearing both exterior backdrops and interior ring holes (`water-ripples`) with zero fringe on light (`#EDEBD6`) and dark (`#1C2119`) surfaces.
2. **Faint sparkle preservation**: Used brightness-preserving foreground downsampling on `arena-sparkles` so tiny 1px gold/ivory/purple sparkles remain crisp.
3. **Cooling fan stationary housing**: Locked all 4 frames to the union bounding box so the dark-olive square housing never jitters while the 4 green blades rotate smoothly.
4. **Server-lights proportion preservation**: Preserved the tall narrow `7×32` vertical strip aspect ratio centered inside `32×32` (no horizontal stretching).
5. **Water-ripples color QA**: Snapped `water-ripples` strictly to the water-blue subpalette (`#9DBFCC`, `#5C7D8C`, `#FAF8EE`, `#EDEBD6`, `#30372B`) to eliminate rose-magenta tinting on the concentric rings.
