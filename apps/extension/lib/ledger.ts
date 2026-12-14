import {
	actions,
	browserModels,
	browserSnapshot,
	ago,
	dateIn,
	type Site,
} from "../../../packages/shared/browser";
import { defaults, type Report, type Reading } from "./types";
export type Ledger = Report & {
	version: 2;
	seen: Record<string, string>;
	until: number;
};
export function fresh(): Ledger {
	return {
		version: 2,
		prefs: defaults(),
		data: {
			version: 1,
			kind: "tokencat.browser",
			timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
			days: [],
		},
		seen: {},
		until: 0,
	};
}
export function migrate(raw: unknown): Ledger {
	if (raw === undefined) return fresh();
	const saved = raw as Ledger;
	if (Number(saved.version) === 1)
		return { ...fresh(), data: browserSnapshot.parse(saved.data) };
	if (saved.version !== 2) throw Error("Unsupported storage version");
	return saved;
}
export function trim(l: Ledger, now = Date.now()) {
	const first = ago(
		dateIn(new Date(now), l.data.timezone),
		l.prefs.retention - 1,
	);
	l.data.days = l.data.days.filter((d) => d.date >= first);
	for (const [key, date] of Object.entries(l.seen))
		if (date < first) delete l.seen[key];
}
export function record(
	l: Ledger,
	site: Site,
	m: Extract<Reading, { kind: "tick" | "event" }>,
	now = Date.now(),
) {
	const date = dateIn(new Date(now), l.data.timezone);
	let seconds = 0;
	if (m.kind === "event") {
		if (
			!actions.includes(m.action) ||
			!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(
				m.id,
			)
		)
			return false;
		const key = `${site}:${m.action}:${m.id}`;
		if (l.seen[key]) return false;
		l.seen[key] = date;
	} else {
		if (!Number.isFinite(m.ms) || m.ms <= 0 || m.ms > 12000) return false;
		seconds = Math.floor(Math.min(m.ms, now - l.until) / 1000);
		// Limit a tick crossing midnight even when the user has travelled.
		while (
			seconds > 0 &&
			dateIn(new Date(now - seconds * 1000), l.data.timezone) !== date
		)
			seconds--;
		if (seconds < 1) return false;
		l.until = now;
	}
	let row = l.data.days.find((d) => d.date === date && d.provider === site);
	if (!row) {
		row = {
			date,
			provider: site,
			prompts: null,
			edits: null,
			regenerations: null,
			starts: null,
			completions: null,
			activeSeconds: null,
			visibleTokens: null,
			models: [],
		};
		l.data.days.push(row);
	}
	if (m.kind === "tick") row.activeSeconds = (row.activeSeconds ?? 0) + seconds;
	else {
		row[m.action] = (row[m.action] ?? 0) + 1;
		if (
			m.model &&
			browserModels.includes(m.model) &&
			!row.models.includes(m.model)
		)
			row.models.push(m.model);
		if (
			l.prefs.estimate &&
			m.estimate &&
			Number.isSafeInteger(m.estimate) &&
			m.estimate > 0 &&
			m.estimate <= 1000000
		)
			row.visibleTokens = (row.visibleTokens ?? 0) + m.estimate;
	}
	return true;
}
