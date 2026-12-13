export const states = [
	"Idle",
	"Blink",
	"Walk",
	"Coding",
	"Drinking",
	"Sleeping",
	"Confused",
	"Philosophical",
	"Celebrating",
	"Cooked",
	"Touch grass",
	"Error",
	"Offline",
] as const;
export type State = (typeof states)[number];
export const reactions = {
	sync: "Celebrating",
	import: "Celebrating",
	load: "Coding",
	water: "Drinking",
	missing: "Confused",
	environment: "Philosophical",
	error: "Error",
	offline: "Offline",
	night: "Sleeping",
	pet: "Celebrating",
	plant: "Touch grass",
	fire: "Cooked",
	tv: "Walk",
} as const;
export function transition(
	event: keyof typeof reactions | null,
	offline: boolean,
	night: boolean,
	missing: boolean,
): State {
	return event
		? reactions[event]
		: offline
			? "Offline"
			: missing
				? "Confused"
				: night
					? "Sleeping"
					: "Idle";
}
export function frame(seconds: number, fps: number, loop: boolean, frames = 4) {
	const n = Math.floor(seconds * fps);
	return loop ? n % frames : Math.min(n, frames - 1);
}
