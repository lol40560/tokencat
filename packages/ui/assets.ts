import manifest from "../../assets/pixel-art/manifest.json";
import catalog from "./catalog.json";
import { type Asset, approved } from "./manifest";
export const all: Asset[] = catalog;
export const available = all.filter((a) => approved(a) && a.src && !a.issue);
export const asset = (id: string) => available.find((a) => a.asset_id === id);
export const mappings: Record<
	string,
	{ asset_id: string; fallback_asset_id: string; fps: number; loop: string }
> = manifest.state_mappings;
export function resolveState(state: string) {
	const key = state.toLowerCase().replaceAll(" ", "-");
	const mapping = mappings[key];
	const id = mapping?.asset_id ?? `cat-${key}`;
	const clip = asset(id);
	return {
		id,
		clip: clip ?? asset(mapping?.fallback_asset_id) ?? asset("mascot_idle"),
		fallback: !clip,
		status: all.find((a) => a.asset_id === id)?.production_status ?? "missing",
	};
}
export function composition(clip: Asset, enabled?: string[]) {
	if (!enabled || !clip.default_layers) return [clip];
	const layers = clip.default_layers.map(asset);
	if (layers.some((a) => !a)) return [clip];
	return layers
		.filter(
			(a): a is Asset =>
				!!a && (a.layer_slot === "body_base" || enabled.includes(a.asset_id)),
		)
		.sort((a, b) => (a.z_index ?? 0) - (b.z_index ?? 0));
}
