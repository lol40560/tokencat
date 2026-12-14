# TokenCat 4.6 · The Living World

The default Headquarters route opens the game. World opens the destination selector. The seven dock buttons share one non-modal window. Tab reaches the room, dock and open window. Left and Right move along the dock, Enter opens a window, and Escape closes it and returns focus to the dock. The title bar can expand reports. Game windows scroll internally. Settings switches to the saved Analytics Mode and controls room movement and sound. Both modes use the same reports and privacy controls.

The game keeps a single 320×180 canvas. The canvas uses nearest-neighbor rendering and a centered mobile crop. Mochi follows short paths across the clear foreground of each scene. Browser reduced motion and the room animation setting pause autonomous movement. Approved environmental sheets draw at the coordinates in the production manifest. The four sheet types remain separate from scenery. The separate wearable files are available in Inventory and Asset Inspector. Canonical sheets with outfits already composited retain their supplied pixels. The six faction crests are collectible-style illustrations and the existing account faction values continue to govern profiles.

Art provenance is [world expansion ef3c806](https://github.com/lol40560/tokencat/tree/ef3c806274b4c64fd89c5fb88a5b5f42c1db8630). The build generates the public PNG allowlist. The extension continues to ship its canonical mascot subset. Raw references and original GIFs stay outside the public web directory.

## Run and verify

Use `pnpm build`, then `pnpm --filter @tokencat/web start -p 3377`. Open `http://127.0.0.1:3377/dashboard?demo` to explore using synthetic data. Use the [local Hall procedure](HALL.md) to run the integration suite on an isolated database. `pnpm smoke` includes the Game Mode and Analytics Mode cases. Live-provider verification, hosted Auth and private-beta launch remain separate milestones. See the [beta runbook](BETA.md).
