import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { available, asset, mappings } from "../packages/ui/assets";
const icon = asset("mascot_icon");
if (!icon || !asset("mascot_idle")) throw Error("Approved Mochi missing");
const base = "apps/extension/";
mkdirSync(`${base}public`, { recursive: true });
copyFileSync(icon.filename, `${base}public/mochi.png`);
for (const font of ["pixelify-sans", "press-start-2p"])
	copyFileSync(`docs/${font}-OFL.txt`, `${base}public/${font}-OFL.txt`);
const list = available
	.filter((a) =>
		/^cat-|^mascot_(idle|portrait|icon)$|^item-water-drop$/.test(a.asset_id),
	)
	.map((a) => ({
		...a,
		src: `data:image/png;base64,${readFileSync(a.filename).toString("base64")}`,
	}));
writeFileSync(`${base}art.json`, JSON.stringify({ list, mappings }));
