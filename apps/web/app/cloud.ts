import { z } from "zod";
import { snapshot, providers, models } from "../../../packages/shared";
import {
	browserSnapshot,
	sites,
	browserModels,
} from "../../../packages/shared/browser";
import { total, sum, price } from "../../../packages/core";
export const categories = {
	tokens: ["Token Olympics", "recorded agent tokens"],
	prompts: ["Professional Yappers", "observed browser prompts"],
	cost: ["Corporate Subsidy Club", "estimated API-equivalent USD"],
	claude: ["Claude Cult", "Claude Code tokens"],
	codex: ["Codex Congregation", "Codex CLI + Desktop tokens"],
	gravity: ["Anti-Newton Society", "Antigravity tokens"],
	models: ["Model Hoppers", "distinct recorded agent models"],
	focus: ["Chronically Online", "estimated focused seconds"],
} as const;
export type Metric = keyof typeof categories;
export const metrics = Object.keys(categories) as Metric[];
export const shares = [...metrics, "providers", "heatmap", "achievements"];
export const scopes = ["All", ...providers, ...sites] as const;
export const factions = [
	"Neutral",
	"Claude",
	"Codex",
	"Gemini",
	"ChatGPT",
] as const;
export const titles = [
	"Rookie",
	"Bug Bard",
	"Tab Keeper",
	"Night Owl",
] as const;
export const handle = z.string().regex(/^[a-z0-9_]{3,24}$/);
export const settings = z
	.strictObject({
		handle,
		bio: z.string().max(140),
		faction: z.enum(factions),
		title: z.enum(titles),
		retention: z.int().min(1).max(3650),
		public: z.boolean(),
		ranking: z.boolean(),
		card: z.boolean(),
		share: z.array(z.enum(shares)).max(shares.length),
	})
	.refine((x) => x.public || !(x.card || x.ranking));
export const board = z.strictObject({
	metric: z.enum(metrics),
	period: z.enum(["day", "week", "month", "all"]),
	scope: z.enum(scopes),
	term: z.string().regex(/^[a-z0-9_]{0,24}$/),
	offset_rows: z.int().min(0).max(100000),
});
export const upload = z.strictObject({
	device: z.uuid(),
	batch: z.uuid(),
	version: z.literal(1),
	revision: z.int().positive(),
	agent: snapshot.optional(),
	browser: browserSnapshot.optional(),
});
export function normalized(raw: unknown) {
	const { agent, browser, ...header } = upload.parse(raw);
	const rows = [
		...(agent?.days.map((d) => {
			const cost = sum(d.models.map((m) => price(m.model, m.tokens)));
			return {
				day: d.date,
				provider: d.provider,
				source: "agent",
				zone: agent.timezone,
				prompts: d.prompts,
				tokens: sum(d.models.map((m) => total(m.tokens))),
				cost: cost === null ? null : Math.round(cost * 1e6),
				models: d.models
					.filter((m) => m.model !== "Unknown")
					.map((m) => 1 + models.indexOf(m.model)),
				incomplete:
					!!agent.incomplete ||
					!d.models.length ||
					d.models.some(
						(m) => m.model === "Unknown" || total(m.tokens) === null,
					),
			};
		}) ?? []),
		...(browser?.days.map((d) => ({
			day: d.date,
			provider: d.provider,
			source: "browser",
			zone: browser.timezone,
			prompts: d.prompts,
			visible: d.visibleTokens,
			seconds: d.activeSeconds,
			edits: d.edits,
			retries: d.regenerations,
			starts: d.starts,
			completions: d.completions,
			models: d.models.map((m) => 41 + browserModels.indexOf(m)),
			incomplete:
				d.prompts === null || d.starts === null || d.completions === null,
		})) ?? []),
	];
	if (!rows.length || rows.length > 5000) throw Error("Invalid size");
	return { ...header, rows };
}
export type Member = { handle: string; faction: string; title: string };
export type Rank = Member & {
	score: number;
	place: number;
	change: number | null;
	percentile: number;
};
export type Board = {
	asOf: string;
	total: number;
	mine: number | null;
	rows: Rank[];
};
export type Sheet = Member & {
	bio: string;
	metrics: { metric: Metric; place: number | null; score: number }[];
	providers:
		| { provider: string; tokens: number | null; prompts: number | null }[]
		| null;
	heatmap: number[] | null;
	achievements: string[] | null;
};
export type Account = {
	combined: {
		provider: string;
		source: string;
		tokens: number | null;
		prompts: number | null;
		visible: number | null;
	}[];
	profile: Member & {
		handle: string | null;
		bio: string;
		is_public: boolean;
		ranking: boolean;
		card: boolean;
		share: string[];
		suspended: boolean;
	};
	preferences: { sync_enabled: boolean; retention_days: number };
	device?: string;
	devices: {
		connection: "agent" | "browser" | null;
		device_id: string;
		revision: number;
		last_sync: string | null;
	}[];
	days: {
		day: string;
		provider: string;
		source: string;
		tokens: number | null;
		prompts: number | null;
		seconds: number | null;
		visible: number | null;
		cost: number | null;
		supported: boolean;
		validated: boolean;
		approved: boolean;
		suspicious: boolean;
		incomplete: boolean;
	}[];
	actions: { handle: string; kind: string }[];
};
export function score(metric: Metric, n: number) {
	return metric === "cost"
		? `$${(n / 1e6).toFixed(4)}`
		: n.toLocaleString("en-US");
}
