# Art handoff
All production art is pending. Google Antigravity with user-designated Nano Banana 3 only. Do not automatically generate, spend credits or overwrite another branch. Coordinate PNG changes on art-assets. The authoritative file registry is assets/pixel-art/registry.json. Dimensions below are logical pixels. All sheets are horizontal, no padding, binary alpha, no anti-aliasing, no embedded text.

|File|Frame size × count|Anchor|Playback and placement|
|---|---|---|---|
|cat.png|32×32 × 52, total 1664×32|(16,30)|Mochi in World at (160,60), lab and portrait. Four frames per state at 5 FPS.|
|room.png|320×96 × 1|(0,0)|Static foreground overlay for World. Transparent window reveals the dynamic sky. No cat or effects.|
|items.png|16×16 × 8, total 128×16|(8,8)|Static inventory, milestone 5. Leaf, mug, book, ribbon, bell, shell, cap, star.|

Cat frame order (zero based). Each range is inclusive. Play left to right.
- 0–3 Idle, 4–7 Blink, 8–11 Walk, 12–15 Coding.
- 16–19 Drinking, 20–23 Sleeping, 24–27 Confused, 28–31 Philosophical.
- 32–35 Celebrating, 36–39 Cooked, 40–43 Touch grass, 44–47 Error, 48–51 Offline.

Drinking, Confused, Celebrating and Error stop at frame four in the app. Other states cycle until transition. Blink is scheduled during idle. Reactions normally return to the ambient state after 2.4 seconds. The lab overrides speed from 1 to 30 FPS and supports loop or one shot. Frame 1 is the leftmost frame of each range.

## Independent runtime layers
These are rendered locally in code. No extra PNG is needed. Each origin is top left unless noted. A tick is one logical drawing step. Timings describe the development build.

|Layer|Bounds or anchor|Cycle|
|---|---|---|
|Sky and distant pines|320×60 at 0,0|Local day 06–18, night otherwise|
|Clouds|40×10 across skyline|2 px/s wrap|
|Stars|320×44|17 steps at 4 Hz, night|
|Shooting star|236,3|1 second every 9 seconds at night|
|Rain|320×60|53 px/s wrap, toggle window|
|Server LEDs|187,37|3 steps at 4 Hz|
|Monitor|97,33, 42×20|23 steps at 4 Hz|
|Fan|center 192,54|4 radians/s loop|
|Droplet|174,42|9 steps at 4 Hz|
|Plants|x 10,73,285,306|2 radians/s sway|
|Fireplace|28,54, 30×27|11 height steps and 22 ember steps at 4 Hz|
|Clock|212,50, 20×10|Live local HH and MM|
|TV|243,48, 25×19|17 steps at 4 Hz|
|Smoke and confetti|120,27 and 134,0|Error or offline smoke and celebration particles, 4 Hz|

## Import
1. Review branch provenance, palette, silhouette and usage rights. Copy approved files from art-assets into assets/pixel-art using exact lowercase names. Keep registry edits on the integration branch.
2. Run pnpm assets. Check the room and cat files in /dev/sprite-lab before marking their status ready. Preview files stay in the tab. Verify paw baseline, guide alignment, all states, day and night and interaction hit areas. The temporary cat comes from scripts/placeholder.ts and apps/web/public/dev/cat.png. The temporary room is procedural.
3. Run pnpm assets --install from the root to copy ready files into ignored apps/web/public/art. Restart Next or rebuild. Repeat install after fresh checkouts. Only ready files are copied. Remove stale copied assets if reverting approvals. Use pnpm assets --strict as the full-art gate. Validation checks filenames, sizes, frame occupancy and transparency. Semantic order, palette and anchors require human review.
