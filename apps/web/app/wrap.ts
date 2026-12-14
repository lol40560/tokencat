import type { Snapshot } from "../../../packages/shared";
import {
	type BrowserSnapshot,
	ago,
	measured,
} from "../../../packages/shared/browser";
import { sum, total, price } from "../../../packages/core";
export function interval(date: string, period: string) {
	const d = new Date(`${date}T00:00:00Z`);
	if (period === "Weekly") {
		const start = ago(date, (d.getUTCDay() + 6) % 7);
		return [start, ago(start, -6)];
	}
	if (period === "Monthly")
		return [
			`${date.slice(0, 8)}01`,
			new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))
				.toISOString()
				.slice(0, 10),
		];
	if (period === "Yearly")
		return [`${date.slice(0, 4)}-01-01`, `${date.slice(0, 4)}-12-31`];
	return [date, date];
}
export type PrivateDay = {
	date: string;
	provider: string;
	source: "browser" | "agent";
	tokens: number | null;
	prompts: number | null;
	models: number[];
	cost: number | null;
	incomplete: boolean;
};
export function wrap(
	a: Snapshot | null,
	b: BrowserSnapshot | null,
	date: string,
	period: string,
	cloud?: PrivateDay[],
) {
	const [first, last] = interval(date, period);
	const inside = (d: { date: string }) => d.date >= first && d.date <= last;
	const agents = cloud
		? cloud.filter((d) => d.source === "agent" && inside(d))
		: (a?.days.filter(inside) ?? []);
	const browser = cloud
		? cloud.filter((d) => d.source === "browser" && inside(d))
		: (b?.days.filter(inside) ?? []);
	const models = new Set<string | number>();
	const counts: (number | null)[] = [],
		costs: (number | null)[] = [];
	let incomplete = false;
	for (const d of [...agents, ...browser]) {
		if ("source" in d) {
			incomplete ||= d.incomplete;
			for (const id of d.models) models.add(id);
			if (d.source === "agent") {
				counts.push(d.tokens);
				costs.push(d.cost === null ? null : d.cost / 1e6);
			}
		} else if ("sessions" in d) {
			incomplete ||= !!a?.incomplete;
			if (!d.models.length) counts.push(null);
			for (const m of d.models) {
				if (m.model !== "Unknown") models.add(m.model);
				counts.push(total(m.tokens));
				costs.push(price(m.model, m.tokens));
			}
		} else for (const name of d.models) models.add(name);
	}
	const prompts = measured(browser.map((d) => d.prompts)),
		tokens = sum(counts);
	const dollars = costs.filter((x) => x !== null);
	const providers = Object.entries(
		Object.groupBy([...browser], (d) => d.provider),
	)
		.map(([name, rows]) => ({
			name,
			count: measured((rows ?? []).map((d) => d.prompts)),
		}))
		.filter((x) => x.count !== null)
		.sort((x, y) => Number(y.count) - Number(x.count));
	const favorite =
		providers
			.filter((x) => x.count === providers[0]?.count)
			.map((x) => x.name)
			.join(" + ") || "Unknown";
	const active = new Set([...agents, ...browser].map((d) => d.date));
	const n = (Date.parse(last) - Date.parse(first)) / 86400000 + 1;
	const cells = Array.from({ length: n }, (_, i) => active.has(ago(first, -i)));
	const persona = !active.size
		? "Mystery guest"
		: models.size >= 3
			? "Model naturalist"
			: tokens && prompts
				? "Dual-class debugger"
				: tokens
					? "Terminal familiar"
					: "Tab explorer";
	return {
		first,
		incomplete,
		last,
		tokens,
		prompts,
		models: models.size || null,
		cost: sum(dollars),
		pricing: `${dollars.length}/${costs.length}`,
		favorite,
		persona,
		cells,
	};
}
