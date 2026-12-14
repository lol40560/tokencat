import pack from "../art.json";
import type { Asset } from "../../../packages/ui/manifest";
import { play } from "../../../packages/ui/play";
const art = pack.list as Asset[];
export const icon = (name: string) => art.find((x) => x.asset_id === name);
export const poses = Object.keys(pack.mappings);
export function animate(canvas: HTMLCanvasElement, state: string) {
	const mapping = pack.mappings[state as keyof typeof pack.mappings];
	const a = icon(mapping?.asset_id) ?? icon("mascot_idle");
	if (!a) return () => {};
	canvas.dataset.pose = state;
	return play(
		canvas,
		a,
		2,
		state === "idle" ? icon(pack.mappings.blink.asset_id) : undefined,
	);
}
