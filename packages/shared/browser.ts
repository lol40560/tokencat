import { z } from "zod";
export const sites = ["ChatGPT", "Claude", "Gemini"] as const;
export type Site = (typeof sites)[number];
export const hosts: Record<Site, string> = {
	ChatGPT: "chatgpt.com",
	Claude: "claude.ai",
	Gemini: "gemini.google.com",
};
export const origin = (site: Site) => `https://${hosts[site]}/*`;
export const browserModels = [
	"GPT-5",
	"GPT-5 mini",
	"GPT-5.4",
	"GPT-5.5",
	"GPT-4o",
	"Sonnet 4.5",
	"Sonnet 4.6",
	"Opus 4.6",
	"Opus 4.7",
	"Opus 4.8",
	"Gemini 2.5 Pro",
	"Gemini 3 Pro",
	"Gemini 3 Flash",
	"Gemini 3.1 Pro",
] as const;
export type BrowserModel = (typeof browserModels)[number];
export const actions = [
	"prompts",
	"edits",
	"regenerations",
	"starts",
	"completions",
] as const;
export type Action = (typeof actions)[number];
const count = z.int().positive().max(1e8).nullable();
export const browserRow = z.strictObject({
	provider: z.enum(sites),
	date: z.iso.date(),
	prompts: count,
	edits: count,
	regenerations: count,
	starts: count,
	completions: count,
	activeSeconds: z.int().positive().max(100800).nullable(),
	visibleTokens: count,
	models: z
		.array(z.enum(browserModels))
		.max(browserModels.length)
		.refine((v) => new Set(v).size === v.length),
});
export const browserSnapshot = z.strictObject({
	kind: z.literal("tokencat.browser"),
	version: z.literal(1),
	timezone: z
		.string()
		.max(64)
		.refine((zone) => {
			try {
				return (
					Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions()
						.timeZone === zone
				);
			} catch {
				return false;
			}
		}),
	days: z
		.array(browserRow)
		.max(1100)
		.refine(
			(rows) =>
				new Set(rows.map((r) => r.date + r.provider)).size === rows.length,
		),
});
export type BrowserSnapshot = z.infer<typeof browserSnapshot>;
export type BrowserRow = z.infer<typeof browserRow>;
export const dateIn = (date: Date, timeZone: string) =>
	new Intl.DateTimeFormat("sv-SE", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(date);
export const ago = (end: string, n: number) =>
	new Date(Date.parse(end) - 86400000 * n).toISOString().slice(0, 10);
export function measured(ns: (number | null)[]) {
	const known = ns.filter((n) => n !== null);
	return known.length ? known.reduce((s, n) => s + n, 0) : null;
}
