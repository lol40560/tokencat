import {
	day,
	type Metrics,
	type Model,
	type Provider,
	type Snapshot,
	snapshot,
} from "../shared";
export type Event = {
	time: number;
	session: string;
	key: string;
	provider: Provider;
	model: Model;
	tokens: Metrics | null;
};
export function sum(ns: (number | null)[]) {
	return ns.length && ns.every((n) => n !== null)
		? ns.reduce((a, b) => a + b, 0)
		: null;
}
export function total(t: Metrics) {
	return sum([t.input, t.output]);
}
export function price(m: Model, t: Metrics) {
	const { input, output, cached } = t;
	if (
		m !== "gpt-5-mini" ||
		input === null ||
		output === null ||
		cached === null
	)
		return null;
	return ((input - cached) * 0.25 + cached * 0.025 + output * 2) / 1e6;
}
export function aggregate(events: Event[], timezone: string) {
	const days: Snapshot["days"] = [];
	const seen = new Map<string, Event>();
	for (const e of events) seen.set(e.provider + e.key, e);
	for (const group of Object.values(
		Object.groupBy(
			[...seen.values()],
			(e) => day(new Date(e.time), timezone) + e.provider,
		),
	)) {
		if (!group) continue;
		const { provider, time } = group[0];
		const models: Snapshot["days"][number]["models"] = [];
		for (const rows of Object.values(
			Object.groupBy(
				group.filter((e) => e.tokens),
				(e) => e.model,
			),
		)) {
			if (!rows) continue;
			function metric(k: keyof Metrics) {
				return sum((rows ?? []).map((e) => e.tokens?.[k] ?? null));
			}
			models.push({
				model: rows[0].model,
				tokens: {
					input: metric("input"),
					output: metric("output"),
					cached: metric("cached"),
					reasoning: metric("reasoning"),
				},
			});
		}
		days.push({
			date: day(new Date(time), timezone),
			provider,
			sessions: new Set(group.map((e) => e.session)).size,
			prompts: group.filter((e) => !e.tokens).length || null,
			models,
		});
	}
	return snapshot.parse({
		version: 1,
		timezone,
		days: days.sort((a, b) => a.date.localeCompare(b.date)),
	});
}
