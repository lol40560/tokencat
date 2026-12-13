# TokenCat — Gemini Static Image Prompt Pack

Copy-paste these prompts into the Gemini consumer web app, download as PNG/JPG, rename to the exact **Target filename**, place in `assets/pixel-art/incoming/`, and run:

```bash
python3 assets/pixel-art/tools/process_assets.py import
```

**Palette lock for all prompts**: `#30372B` dark outline, `#EDEBD6` warm paper, `#BBCB9D` game green, `#77915C` forest green, `#9DBFCC` water blue, `#B96F64` damage red, `#D6B963` gold, `#A395BB` rare purple.
**Negative rules for all prompts**: No text, no letters, no numbers, no UI panels, no watermark, no brand logos, no gradients, no antialiasing, no 3D rendering, no photorealism.

---

## Batch 3 — Remaining Environments (`320x180`, 16:9, No Mascot)

Save as `env-<name>.png` in `assets/pixel-art/incoming/` -> outputs to `assets/pixel-art/environments/<name>.png`.

| Asset ID | Target Filename | Priority | Scene Prompt (Prefix: `Original 16:9 retro 8-bit Game Boy Color pixel-art game background, crisp hard pixels, TokenCat muted olive/paper/green/blue/gold/red/purple palette, generous center-bottom negative space for a 32x32 mascot sprite, NO cat, NO text, NO UI:`) |
|---|---|---|---|
| `env-data-center` | `env-data-center.png` | P1 | Retro pixel-art server aisle with towering dark olive server racks on left and right, tiled floor corridor in center, static dark LED slots for separate animated overlays |
| `env-dry-lake` | `env-dry-lake.png` | P1 | Cracked warm-paper dry lakebed with an abandoned tiny wooden rowboat and distant cooling towers on the horizon under pale water-blue sky |
| `env-grass-field` | `env-grass-field.png` | P1 | Peaceful cozy 8-bit RPG meadow with rolling game-green and forest-green grass, tiny wildflowers, blue sky, open path in foreground |
| `env-hall-of-shame` | `env-hall-of-shame.png` | P2 | Satirical retro museum gallery with empty pixel picture frames, velvet damage-red ropes, checkered floor, dim spotlights |
| `env-achievement-museum` | `env-achievement-museum.png` | P2 | Grand cozy 8-bit trophy hall with wooden pedestals, gold trim, arched windows, wide open center floor |
| `env-gpu-mines` | `env-gpu-mines.png` | P2 | Underground pixel-art crystal mine with glowing green/gold GPU veins embedded in dark olive rock, minecart rails in foreground |
| `env-cyber-city` | `env-cyber-city.png` | P2 | Playful 8-bit retro rooftop overlooking a muted purple-and-olive pixel skyline at dusk with antenna towers and open rooftop floor |
| `env-ai-apocalypse` | `env-ai-apocalypse.png` | P2 | Comically absurd pixel-art ruined office overgrown with cables and vines under a dramatic muted damage-red and gold sky, open foreground |

---

## Batch 4 — Remaining Item Icons (`16x16`, Transparent via `#FF00FF` Magenta)

Save as `item-<name>.png` in `assets/pixel-art/incoming/` -> outputs to `assets/pixel-art/items/<name>.png`.
(Already done: `water-drop.png`, `gpu.png`.)

Prompt template for each:
> Original retro 8-bit 16x16-grid pixel-art RPG item icon of a **[ITEM]**, centered with generous margin on a completely flat solid bright magenta (#FF00FF) background. Crisp 1px dark olive-black outline (#30372B), muted TokenCat retro palette (#EDEBD6, #BBCB9D, #77915C, #9DBFCC, #B96F64, #D6B963, #A395BB). Hard pixel edges only, no text, no gradients, no drop shadow.

Remaining 18 items:
`item-water-bottle.png`, `item-cpu.png`, `item-battery.png`, `item-coin.png`, `item-token-crystal.png`, `item-flame.png`, `item-brain.png`, `item-skull.png`, `item-keyboard.png`, `item-terminal.png`, `item-server.png`, `item-coffee-mug.png`, `item-trophy.png`, `item-crown.png`, `item-cat-food-can.png`, `item-grass-tile.png`, `item-hourglass.png`, `item-sunglasses.png`.

---

## Batch 5 — Remaining Achievement Icons (`32x32`, Transparent via `#FF00FF`)

Save as `ach-<name>.png` in `assets/pixel-art/incoming/` -> outputs to `assets/pixel-art/achievements/<name>.png`.
(Already done: `independent-thought.png`, `tokenmaxxer.png`, `hydrological-liability.png`; `completely-cooked.png` is P0 in `MANUAL_GENERATION_QUEUE.md`.)

Remaining 12 achievements (attach `assets/pixel-art/reference/canonical_mascot_reference_original.jpg` for cat ones, preserving white fur, half-lidded deadpan eyes, purple collar #A395BB, and golden bell #D6B963):
- `ach-ghost-employee.png`: tiny pixel ghost wearing a corporate red tie
- `ach-model-infidelity.png`: two pixel broken hearts in damage-red (#B96F64)
- `ach-silicon-insomnia.png`: crescent gold moon above a glowing retro CRT computer
- `ach-touch-grass.png`: TokenCat (reference attached) relaxing deadpan on a patch of green grass
- `ach-senior-prompt-engineer.png`: gleaming golden pixel keyboard (#D6B963)
- `ach-npc-with-api-access.png`: mechanical pixel robot brain with tiny antenna
- `ach-agi-will-fix-it.png`: mystical rare-purple (#A395BB) crystal ball on wooden stand
- `ach-return-to-monke.png`: retro 8-bit golden pixel banana
- `ach-technical-debt-collector.png`: absurdly tall scrolling pixel paper receipt/invoice (no readable text)
- `ach-artificial-dependency.png`: TokenCat (reference attached) comically tangled in dark-olive server cables
- `ach-the-last-neuron.png`: single glowing golden-purple pixel neuron firing a tiny spark
- `ach-gpu-landlord.png`: retro green pixel GPU wearing a golden crown (#D6B963)

---

## Batch 6 — Original Provider Faction Crests (`32x32`, Transparent via `#FF00FF`)

**Important**: Original playful fantasy RPG crests only — NEVER imitate official logos.
Save as `faction-<slug>.png` in `assets/pixel-art/incoming/` -> outputs to `assets/pixel-art/factions/<slug>.png`.

| Target Filename | Faction Concept | Crest Motif |
|---|---|---|
| `faction-peoples-republic-of-gpt.png` | The People's Republic of GPT | Retro 8-bit green wreath shield with golden pixel star & gear |
| `faction-church-of-anthropic.png` | The Church of Anthropic | Warm-paper & gold stained-glass gothic arch crest with tiny lantern |
| `faction-order-of-technical-debt.png` | The Order of Technical Debt | Dark-olive heraldic shield with stacked pixel scrolls & cracked hourglass |
| `faction-autonomous-republic.png` | The Autonomous Republic | Pixel compass rose & golden cogwheel banner crest |
| `faction-anti-newton-society.png` | The Anti-Newton Society | Upside-down floating pixel apple over a purple orbit ring |
| `faction-twin-kingdom.png` | The Twin Kingdom | Twin gold-and-blue pixel stars flanking a royal pixel crown |
| `faction-brotherhood-of-tab.png` | The Brotherhood of Tab | Ornate pixel keycap crest with crossed quill and arrow |
| `faction-deep-mines.png` | The Deep Mines | Crossed pixel pickaxes over a deep-water glowing crystal |
| `faction-citation-guild.png` | The Citation Guild | Open pixel spellbook with golden magnifying glass |
| `faction-chaos-realm.png` | The Chaos Realm | Jagged red-and-purple pixel lightning vortex emblem |
| `faction-terminal-wizards.png` | The Terminal Wizards | Wizard hat above a tiny green CRT prompt chevron emblem |
| `faction-free-software-rebels.png` | The Free Software Rebels | Raised pixel wrench and open padlock crest in forest green |

---

## Batch 7 — Cosmetics (`32x32`, Transparent via `#FF00FF`)

- **Default equipped wearable layers (ALREADY PRODUCTION-READY)**:
  - `assets/pixel-art/cosmetics/wearables/collar-purple.png` (`32×32`, official default purple collar)
  - `assets/pixel-art/cosmetics/wearables/bell-gold.png` (`32×32`, official default golden bell)
- **Additional replaceable wearable overlays** (attach `assets/pixel-art/reference/canonical_mascot_reference_original.jpg` so anchor/head/neck alignment matches `mascot_idle_base.png`; prompt: *draw ONLY the wearable item positioned for canonical TokenCat's 32x32 frame on flat `#FF00FF` magenta so it layers cleanly over the base cat*):
  `cosmetic-wizard-hat.png`, `cosmetic-crown.png`, `cosmetic-sunglasses.png`, `cosmetic-developer-hoodie.png`, `cosmetic-corporate-tie.png`, `cosmetic-spacesuit.png`, `cosmetic-tin-foil-hat.png`, `cosmetic-headphones.png`, `cosmetic-water-bottle.png`, `cosmetic-tiny-laptop.png`, `cosmetic-golden-gpu.png`, `cosmetic-newspaper.png`.
- **Room decorations** (`32x32` standalone props on `#FF00FF`):
  `cosmetic-cat-bed.png`, `cosmetic-retro-television.png`, `cosmetic-potted-plant.png`, `cosmetic-arcade-machine.png`.

---

## Batch 8 — Brand Assets (No Embedded Text)

Generate with **`assets/pixel-art/reference/canonical_mascot_reference_original.jpg`** attached (preserving canonical white fur, half-lidded deadpan eyes, purple collar, and golden bell), keeping generous clean negative space for HTML/engineering typography:
- `brand-app-icon.png` (1:1), `brand-favicon-mascot.png` (1:1), `brand-logo-mascot.png` (1:1)
- `brand-hero-artwork.png` (16:9), `brand-github-social-bg.png` (16:9), `brand-og-bg.png` (16:9)
- `brand-ai-wrapped-bg.png` (9:16 vertical), `brand-profile-bg.png` (16:9)
