import { readFileSync, readdirSync } from "node:fs";
import { PNG } from "pngjs";
import registry from "../assets/pixel-art/registry.json";
const dir = "assets/pixel-art/";
for (const f of readdirSync(dir))
	if (f !== "registry.json" && !registry.some((a) => a.file === f))
		throw Error(`Unexpected file ${f}`);
for (const a of registry) {
	if (!readdirSync(dir).includes(a.file)) {
		console.warn("Missing", a.file);
		if (process.argv.includes("--strict") || a.status === "ready")
			process.exitCode = 1;
		continue;
	}
	const p = PNG.sync.read(readFileSync(dir + a.file));
	if (p.width !== a.width * a.frames || p.height !== a.height)
		throw Error(`${a.file} dimensions`);
	for (let i = 0; i < a.frames; i++) {
		const alpha = new Set<number>();
		for (let y = 0; y < p.height; y++)
			for (let x = 0; x < a.width; x++)
				alpha.add(p.data[4 * (y * p.width + x + i * a.width) + 3]);
		if (
			!alpha.has(255) ||
			alpha.has(0) !== a.transparent ||
			alpha.size > (a.transparent ? 2 : 1)
		)
			throw Error(`${a.file} alpha/frame ${i}`);
	}
}
if (process.argv.includes("--install") && !process.exitCode) {
	const { copyFileSync, mkdirSync } = await import("node:fs");
	mkdirSync("apps/web/public/art", { recursive: true });
	for (const a of registry)
		if (a.status === "ready")
			copyFileSync(dir + a.file, `apps/web/public/art/${a.file}`);
}
