import { z } from "zod";
export const providers = [
	"Codex",
	"Codex CLI",
	"Codex Desktop",
	"Claude Code",
	"Antigravity",
] as const;
export type Provider = (typeof providers)[number];
export const models = [
	"gpt-5-mini",
	"gpt-5.4-nano",
	"gpt-5.2",
	"gpt-5.2-codex",
	"gpt-5.1-codex-max",
	"gpt-5.1-codex-mini",
	"gpt-5.1-codex",
	"gpt-5.1",
	"o3",
	"gpt-4.1",
	"gpt-5.4",
	"gpt-5.4-mini",
	"gpt-5",
	"gpt-5-codex",
	"gpt-5.3-codex",
	"gpt-5.5",
	"claude-sonnet-4-5",
	"claude-sonnet-4-5-20250929",
	"claude-sonnet-4-20250514",
	"claude-opus-4-5-20251101",
	"claude-haiku-4-5-20251001",
	"claude-opus-4-7",
	"claude-opus-4-8",
	"gemini-3.1-pro",
	"gemini-3-flash",
	"claude-opus-4-6",
	"claude-sonnet-4-6",
	"gemini-3-pro",
	"gemini-2.5-pro",
	"Unknown",
] as const;
export type Model = (typeof models)[number];
export function safeModel(x: unknown): Model {
	return models.find((m) => m === x) ?? "Unknown";
}
const count = z.int().min(0).max(1e11).nullable();
export const metrics = z
	.strictObject({
		input: count,
		output: count,
		cached: count,
		reasoning: count,
	})
	.refine(
		(t) =>
			(t.cached ?? 0) <= (t.input ?? Infinity) &&
			(t.reasoning ?? 0) <= (t.output ?? Infinity),
	);
export type Metrics = z.infer<typeof metrics>;
const unique = (ids: string[]) => ids.length === new Set(ids).size;
export const snapshot = z.strictObject({
	version: z.literal(1),
	incomplete: z.boolean().optional(),
	timezone: z
		.string()
		.max(64)
		.refine((zone) => {
			try {
				return (
					new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions()
						.timeZone === zone
				);
			} catch {
				return false;
			}
		}),
	days: z
		.array(
			z.strictObject({
				date: z.iso.date(),
				provider: z.enum(providers),
				sessions: count,
				prompts: count,
				models: z
					.array(z.strictObject({ model: z.enum(models), tokens: metrics }))
					.max(models.length)
					.refine((a) => unique(a.map((x) => x.model))),
			}),
		)
		.max(20000)
		.refine((a) => unique(a.map((x) => x.date + x.provider))),
});
export type Snapshot = z.infer<typeof snapshot>;
export function day(date: Date, timeZone: string) {
	return new Intl.DateTimeFormat("sv-SE", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(date);
}
