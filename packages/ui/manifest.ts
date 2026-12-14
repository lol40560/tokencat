export type Entry = {
	overlay_placements?: { env: string; x: number; y: number; scale: number }[];
	default_layers?: string[];
	z_index?: number;
	layer_slot?: string;
	asset_id: string;
	filename: string;
	native_dimensions: string;
	frame_width: number;
	frame_height: number;
	frame_count: number;
	anchor_position: { x: number; y: number };
	fps?: number;
	loop_behavior: string;
	production_status: string;
	frame_durations_ms?: number[];
	preview_gif?: string;
	review_flags?: unknown[];
};
export type Asset = Entry & {
	src: string;
	issue: string;
	original: number[];
	preview: number[];
};
export function approved(a: Entry) {
	if (a.review_flags?.length) return false;
	return (
		a.production_status === "canonical_approved" ||
		a.production_status === "production_ready"
	);
}
export function validate(a: Entry, w: number, h: number) {
	const {
		frame_count: n,
		frame_width: x,
		frame_height: y,
		anchor_position: p,
	} = a;
	if (
		![x, y, n].every((v) => Number.isSafeInteger(v) && v > 0) ||
		n * x !== w ||
		y !== h ||
		a.native_dimensions !== `${w}x${h}`
	)
		return "Sheet dimensions";
	if (
		!p ||
		!Number.isInteger(p.x) ||
		!Number.isInteger(p.y) ||
		p.x < 0 ||
		p.x > x ||
		p.y < 0 ||
		p.y > y
	)
		return "Invalid anchor";
	if (
		a.frame_durations_ms &&
		(a.frame_durations_ms.length !== n ||
			a.frame_durations_ms.some((d) => !Number.isFinite(d) || d <= 0))
	)
		return "Frame timings";
	if (
		n > 1 &&
		a.loop_behavior !== "none" &&
		!a.frame_durations_ms &&
		!((a.fps ?? 0) > 0)
	)
		return "Missing FPS";
	return "";
}
export function frameAt(a: Entry, ms: number, fps?: number, loop?: boolean) {
	const times = fps ? undefined : a.frame_durations_ms;
	const period = 1000 / (fps || a.fps || 1);
	const length = times?.reduce((s, x) => s + x, 0) ?? period * a.frame_count;
	let offset = Math.max(0, ms);
	if (loop ?? a.loop_behavior === "loop") offset %= length;
	else if (offset >= length) return a.frame_count - 1;
	if (!times) return Math.min(a.frame_count - 1, Math.floor(offset / period));
	for (let i = 0; i < times.length; i++) {
		if (offset < times[i]) return i;
		offset -= times[i];
	}
	return times.length - 1;
}
