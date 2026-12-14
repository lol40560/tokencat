import {
	sites,
	type Site,
	type BrowserSnapshot,
	type Action,
	type BrowserModel,
} from "../../../packages/shared/browser";
export type Health = "Waiting" | "Ready" | "Degraded";
export type Options = { enabled: boolean; paused: boolean; health: Health };
export type Preferences = {
	paused: boolean;
	estimate: boolean;
	companion: boolean;
	jokes: boolean;
	retention: 7 | 30 | 90 | 365;
	port: number;
	sites: Record<Site, Options>;
};
export type Report = { prefs: Preferences; data: BrowserSnapshot };
export type Reading =
	| {
			kind: "event";
			action: Action;
			id: string;
			model?: BrowserModel;
			estimate?: number;
	  }
	| { kind: "health"; health: Health }
	| { kind: "tick"; ms: number }
	| { kind: "hello" };
export type Control =
	| { kind: "view" | "erase" }
	| { kind: "enable" | "revoke" | "pauseSite"; site: Site }
	| { kind: "toggle"; key: "paused" | "companion" | "estimate" | "jokes" }
	| { kind: "retention" | "port"; value: number };
export type Session = {
	active: boolean;
	estimate: boolean;
	companion: boolean;
	jokes: boolean;
};
export const defaults = (): Preferences => ({
	paused: false,
	companion: false,
	estimate: false,
	jokes: true,
	retention: 30,
	port: 3377,
	sites: Object.fromEntries(
		sites.map((p) => [p, { enabled: false, paused: false, health: "Waiting" }]),
	) as Preferences["sites"],
});
