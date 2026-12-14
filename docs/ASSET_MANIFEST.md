# Mochi asset integration
[manifest.json](../assets/pixel-art/manifest.json) owns production metadata. [Art tracker](art/ASSET_TRACKER.md) and [handoff](art/ENGINEERING_HANDOFF.md) describe the identity and queue. The scoped replacement command below supersedes older --force instructions.

## Import from the art branch
1. Review the approved Gemini export with the artist. Only place intended inputs in assets/pixel-art/incoming. Do not upload transcripts or use paid image services.
2. In a Python environment with Pillow and NumPy, run the importer from the repository root. To replace the legacy idle sheet, use the scoped second command **instead of** the first. Review its archive and diff before committing.

```sh
python3 assets/pixel-art/tools/process_assets.py import
python3 assets/pixel-art/tools/process_assets.py import --replace cat-idle
python3 assets/pixel-art/tools/process_assets.py validate
pnpm assets
pnpm build
pnpm smoke
```

3. Verify face, collar, bell, loop seam and paw alignment in /dev/sprite-lab. Check frame order, preview versus original timing and both environments. A visual reviewer still needs to assess identity. No code edits are needed for approved sheets. Restart the web process after a new production build.
4. Review the integration branch before publication. No deploy or main merge is part of this flow.

## Runtime contract
The build generates an ignored catalog and publishes only validated assets with canonical_approved or production_ready status and no review flags. The dedicated public/art directory is generated, never edit it manually. The URL is /art/{asset_id}.png. The proxy rejects other paths under /art and /assets. Raw originals, incoming files, GIF previews and individual source frames are not copied. The art team's repository history still contains their source package.

Horizontal sheets use frame_width × frame_height cells with no padding. The validator checks the PNG, dimensions, count, anchors, alpha, occupancy and optional positive frame_durations_ms. Timing priority is an inspector override, explicit frame durations, original raw/incoming_originals GIF delays when frame counts agree, then FPS. Resampled sheets without explicit timing use the published FPS. Preview GIF delays are diagnostics only. Frame position uses elapsed time, the clip's loop_behavior and its own anchor. One-shots hold the last cell.

The state resolver checks state_mappings, then the cat-{state} naming convention. It only selects approved entries. Missing, flagged and legacy poses fall back to mascot_idle. Original Offline and the handoff's Crying both remain selectable. The canonical v1.0.0 pack from 0c762087 provides all 13 mapped poses. Offline retains the approved static fallback. No legacy artwork is drawn. The static composite and its ordered base, collar and bell layers are mutually exclusive. The inspector can preview a local sheet in memory, without approval or publication.

The day and night assets have different desk, window and plant coordinates. Canvas weather is clipped to each window. Monitor, fan, LEDs, fire, TV, clock, droplet, plant and particle effects remain independent. Use the lab to test positioning when changing a room. Future artwork with different scenery needs placement review.

pnpm assets checks supplied files. pnpm assets --strict additionally requires every mapped pose to be approved. A new animation must pass approval and validation. Do not relabel legacy files.
