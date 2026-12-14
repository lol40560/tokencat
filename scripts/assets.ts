import {
	readdirSync,
	unlinkSync,
	existsSync,
	readFileSync,
	mkdirSync,
	writeFileSync,
	realpathSync,
} from "node:fs";
import { resolve } from "node:path";
import { PNG } from "pngjs";
import manifest from "../assets/pixel-art/manifest.json";
import {
	type Asset,
	type Entry,
	approved,
	validate,
} from "../packages/ui/manifest";
const root = resolve("assets/pixel-art");
const dest = "apps/web/public/art";
mkdirSync(dest, { recursive: true });
function safe(path: string) {
	if (
		!/^assets\/pixel-art\/[\w/-]+\.(png|gif)$/.test(path) ||
		!realpathSync(path).startsWith(`${root}/`)
	)
		throw Error("Unsafe file");
	return readFileSync(path);
}
function delays(path: string) {
	if (!existsSync(path)) return [];
	const data = safe(path),
		times: number[] = [];
	if (data.toString("ascii", 0, 3) !== "GIF") throw Error();
	const table = (b: number) => (b & 128 ? 6 * (1 << (b & 7)) : 0);
	let i = 13 + table(data[10]),
		delay = 0;
	while (i < data.length) {
		const type = data[i++];
		if (type === 59) break;
		if (type === 33) {
			if (data[i++] === 249) delay = data.readUInt16LE(i + 2) * 10;
		} else if (type === 44) {
			times.push(delay);
			delay = 0;
			i += 10 + table(data[i + 8]);
		} else throw Error();
		while (i < data.length && data[i]) i += data[i] + 1;
		i++;
	}
	return times;
}
const ids = new Set<string>();
const catalog: Asset[] = manifest.assets.map((a: Entry) => {
	if (!/^[\w-]+$/.test(a.asset_id) || ids.has(a.asset_id))
		throw Error("Unsafe or duplicate asset id");
	ids.add(a.asset_id);
	const item: Asset = { ...a, src: "", issue: "", preview: [], original: [] };
	try {
		if (
			!/^assets\/pixel-art\/(mascot|sprites|environments|items|achievements|cosmetics|reference|brand|providers|effects|factions)\/[\w/-]+\.png$/.test(
				a.filename,
			)
		)
			throw Error();
		const bytes = safe(a.filename),
			p = PNG.sync.read(bytes);
		item.issue = validate(a, p.width, p.height);
		if (
			a.overlay_placements?.some(({ env, x, y, scale }) => {
				const room = manifest.assets.find((item) => item.asset_id === env);
				return (
					!room ||
					!approved(room) ||
					room.native_dimensions !== "320x180" ||
					![x, y, scale].every(Number.isFinite) ||
					x < 0 ||
					y < 0 ||
					scale <= 0 ||
					x + a.frame_width * scale > 320 ||
					y + a.frame_height * scale > 180
				);
			})
		)
			item.issue = "Invalid overlay placement";
		if (!item.issue) {
			for (let i = 0; i < a.frame_count; i++) {
				const alpha = new Set<number>();
				for (let y = 0; y < p.height; y++)
					for (let x = 0; x < a.frame_width; x++)
						alpha.add(p.data[4 * (y * p.width + i * a.frame_width + x) + 3]);
				if (
					!alpha.has(255) ||
					[...alpha].some((v) => v !== 0 && v !== 255) ||
					((!a.filename.includes("/environments/") || !!a.overlay_placements) &&
						!alpha.has(0))
				)
					item.issue = "Alpha or blank frame";
			}
		}
		item.preview = delays(
			a.preview_gif ?? `assets/pixel-art/previews/${a.asset_id}.gif`,
		);
		item.original = delays(
			`assets/pixel-art/raw/incoming_originals/${a.asset_id}.gif`,
		);
		if (
			!item.frame_durations_ms &&
			item.original.length === a.frame_count &&
			item.original.every((x) => x > 0)
		)
			item.frame_durations_ms = item.original;
		if (approved(a) && !item.issue) {
			item.src = `/art/${a.asset_id}.png`;
			writeFileSync(`apps/web/public${item.src}`, bytes);
		}
	} catch {
		item.issue = "Missing, unsafe or unreadable file";
	}
	console.log(
		a.asset_id,
		item.issue || a.production_status,
		item.preview.join(","),
	);
	return item;
});
for (const name of readdirSync(dest))
	if (
		/^[\w-]+\.png$/.test(name) &&
		!catalog.some((a) => a.src === `/art/${name}`)
	)
		unlinkSync(`${dest}/${name}`);
writeFileSync(
	"packages/ui/catalog.json",
	`${JSON.stringify(catalog, null, 2)}\n`,
);
if (catalog.some((a) => a.issue) && !process.argv.includes("--prepare"))
	process.exitCode = 1;
if (
	process.argv.includes("--strict") &&
	(catalog.some((a) => approved(a) && !a.src) ||
		Object.values(manifest.state_mappings).some(
			(m) => !catalog.some((a) => a.asset_id === m.asset_id && a.src),
		))
)
	process.exitCode = 1;
