import { it, expect } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { adapter } from "../packages/providers";
import { aggregate, total, price } from "../packages/core";
import { snapshot } from "../packages/shared";
import { impact } from "../packages/environment-engine";
const timestamp = "2026-01-01T16:30:00Z";
const meta = { type: "session_meta", payload: { id: "secret" } };
const event = (n: number) => ({
	type: "event_msg",
	timestamp,
	payload: {
		type: "token_count",
		info: {
			total_token_usage: {
				input_tokens: n,
				output_tokens: n,
				cached_input_tokens: 1,
				reasoning_output_tokens: 1,
			},
		},
	},
});
const lines = [
	meta,
	{ type: "turn_context", payload: { model: "gpt-5-mini" } },
	event(5),
	event(5),
	event(7),
	{
		type: "event_msg",
		timestamp,
		payload: { type: "user_message", message: "secret" },
	},
].map((x) => JSON.stringify(x));
it("deduplicates cumulative records, copies and subsets across midnight", () => {
	const a = adapter("Codex");
	lines.forEach(a.line);
	const { events } = a.result();
	const [d] = aggregate([...events, ...events], "Asia/Taipei").days;
	expect(d).toMatchObject({ date: "2026-01-02", sessions: 1, prompts: 1 });
	expect(total(d.models[0].tokens)).toBe(14);
	expect(price(d.models[0].model, d.models[0].tokens)).toBeCloseTo(
		0.000015525,
		9,
	);
});
it("preserves unavailable metrics, filters unknown model and tool results", () => {
	const a = adapter("Claude Code");
	for (const usage of [
		{ input_tokens: 3, output_tokens: 4 },
		{ input_tokens: 3, output_tokens: 5 },
	])
		a.line(
			JSON.stringify({
				timestamp,
				type: "assistant",
				sessionId: "secret",
				message: { id: "x", model: "secret", usage },
			}),
		);
	a.line(
		JSON.stringify({
			timestamp,
			type: "user",
			uuid: "abc",
			sessionId: "secret",
			message: { content: [{ type: "tool_result" }] },
		}),
	);
	expect(aggregate(a.result().events, "UTC").days[0]).toMatchObject({
		prompts: null,
		models: [{ model: "Unknown", tokens: { input: null, output: 5 } }],
	});
});
it("includes Claude cache creation and reads once", () => {
	const a = adapter("Claude Code");
	a.line(
		JSON.stringify({
			timestamp,
			type: "assistant",
			sessionId: "s",
			message: {
				id: "m",
				usage: {
					input_tokens: 1,
					output_tokens: 2,
					cache_read_input_tokens: 3,
					cache_creation_input_tokens: 4,
				},
			},
		}),
	);
	expect(a.result().events[0].tokens?.input).toBe(8);
});
it("only accepts identifiable v2 Antigravity rows", () => {
	const a = adapter("Antigravity");
	for (const v of [1, 2])
		a.line(
			JSON.stringify({
				type: "usage",
				sessionId: "s",
				responseId: "r",
				timestamp: Date.parse(timestamp),
				v,
				input: 4,
				cacheRead: 3,
				cacheWrite: 2,
				output: 5,
				reasoning: 6,
			}),
		);
	expect(a.result()).toMatchObject({
		invalid: 1,
		events: [{ tokens: { input: 9, output: 11 } }],
	});
});
it("rejects extra fields and unsupported factors", () => {
	expect(
		snapshot.safeParse({ version: 1, days: [], timezone: "UTC", prompt: "x" })
			.success,
	).toBe(false);
	expect(impact("agent").directMl).toBeNull();
});
it("gates access, ignores damaged lines, rescans incrementally and exports sanitized JSON", () => {
	const dir = mkdtempSync(join(tmpdir(), "tc-"));
	const run = (...args: string[]) =>
		spawnSync(
			process.execPath,
			["--import", "tsx", "apps/collector/index.ts", ...args],
			{ encoding: "utf8", env: { ...process.env, TOKENCAT_HOME: dir } },
		);
	const scan = ["scan", "--codex", dir];
	expect(run(...scan).status).toBe(2);
	expect(run(...scan, "--consent").status).toBe(1);
	writeFileSync(join(dir, "secret.jsonl"), [...lines, "{"].join("\n"));
	expect(run(...scan, "--consent", "--queue").stdout).toContain("invalid: 1");
	expect(readFileSync(join(dir, "pending.json"), "utf8")).not.toContain(
		"secret",
	);
	expect(run(...scan, "--consent").stdout).toContain("reused: 1");
	const args = ["--file", join(dir, "out.json")];
	expect(run("export", ...args).status).toBe(0);
	expect(run("import", ...args).status).toBe(0);
}, 20000);
import { PGlite } from "@electric-sql/pglite";
import { lines as humor, joke } from "../packages/humor-engine";
import { transition, frame, states } from "../packages/pet-engine";
it("keeps context lines distinct, optional and cooldown-aware", () => {
	expect(new Set(humor).size).toBeGreaterThanOrEqual(200);
	expect(joke("empty", "Off", 2, 0)).toBe("");
	const first = joke("empty", "Developer", 2, 0);
	expect(joke("empty", "Developer", 2, 0, [first])).not.toBe(first);
});
it("handles mascot precedence, one shots and loops", () => {
	expect(states.length).toBe(13);
	expect(transition(null, false, true, true)).toBe("Confused");
	expect(transition("sync", false, false, false)).toBe("Celebrating");
	expect(transition(null, true, false, false)).toBe("Offline");
	expect(frame(1, 5, false)).toBe(3);
	expect(frame(1, 5, true)).toBe(1);
});
it("restricts private rows using simulated auth identities in embedded Postgres", async () => {
	const db = new PGlite();
	try {
		await db.exec(`create schema auth;create table auth.users(id uuid primary key);create role anon;create role authenticated;
create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;
grant usage on schema auth to authenticated;
`);
		await db.exec(
			readFileSync("supabase/migrations/202612140001_private.sql", "utf8"),
		);
		const id = "00000000-0000-0000-0000-000000000001";
		await db.exec(
			`insert into auth.users values ('${id}'),(gen_random_uuid());insert into profiles(user_id) select id from auth.users;set role anon`,
		);
		await expect(db.query("select * from profiles")).rejects.toThrow();
		await db.exec(`reset role;set role authenticated;set app.uid='${id}'`);
		expect(
			(await db.query("select user_id,is_public from profiles")).rows,
		).toEqual([{ user_id: id, is_public: false }]);
		await expect(
			db.query("update profiles set is_public=true"),
		).rejects.toThrow();
		await expect(db.query("delete from usage_aggregates")).rejects.toThrow();
		await db.exec(`reset role;delete from auth.users where id='${id}'`);
		expect((await db.query("select * from profiles")).rows.length).toBe(1);
	} finally {
		await db.close();
	}
}, 30000);
it("rejects inherited fork history and merges consecutive delta-only and cumulative events", () => {
	const a = adapter("Codex");
	a.line(JSON.stringify(meta));
	const delta = {
		...event(3),
		payload: {
			type: "token_count",
			info: { last_token_usage: event(3).payload.info.total_token_usage },
		},
	};
	for (const row of [
		delta,
		delta,
		event(9),
		{
			type: "session_meta",
			payload: { id: "child", forked_from_id: "secret" },
		},
		event(10),
	])
		a.line(JSON.stringify(row));
	expect(
		aggregate(a.result().events, "UTC").days[0].models[0].tokens.input,
	).toBe(9);
	expect(a.result().invalid).toBe(1);
});
it("rejects duplicates, malformed dates and out-of-bounds subset values", () => {
	const a = adapter("Codex");
	lines.forEach(a.line);
	const data = aggregate(a.result().events, "UTC");
	expect(
		snapshot.safeParse({ ...data, days: [...data.days, ...data.days] }).success,
	).toBe(false);
	data.days[0].models[0].tokens.cached = 100000;
	expect(snapshot.safeParse(data).success).toBe(false);
	data.days[0].models[0].tokens.cached = null;
	data.days[0].date = "2026-02-31";
	expect(snapshot.safeParse(data).success).toBe(false);
});
import { asset, resolveState, all, composition } from "../packages/ui/assets";
import { approved, frameAt, validate } from "../packages/ui/manifest";
import { project } from "../packages/providers/project";
it("publishes only approved entries and resolves missing poses with the canonical composite", () => {
	expect(resolveState("unassigned").clip?.asset_id).toBe("mascot_idle");
	for (const a of all) {
		if (a.production_status === "legacy" || a.issue) {
			expect(asset(a.asset_id)).toBeUndefined();
			expect(a.src).toBe("");
		}
	}
	for (const s of states) expect(resolveState(s).clip?.src).toMatch(/^\/art\//);
});
it("keeps the composite exclusive of separate ordered wearables", () => {
	const idle = asset("mascot_idle");
	if (!idle) throw Error();
	expect(composition(idle)).toEqual([idle]);
	expect(composition(idle, []).map((a) => a.asset_id)).toEqual([
		"mascot_idle_base",
	]);
	expect(
		composition(idle, ["cosmetic-bell-gold", "cosmetic-collar-purple"]).map(
			(a) => a.asset_id,
		),
	).toEqual(idle.default_layers);
});
it("handles irregular durations, FPS overrides, one shots and malformed future sheets", () => {
	const template = asset("mascot_idle");
	if (!template) throw Error();
	const clip = {
		...template,
		frame_width: 23,
		frame_height: 35,
		frame_count: 3,
		native_dimensions: "69x35",
		fps: 5,
		frame_durations_ms: [50, 200, 100],
		loop_behavior: "loop",
	};
	expect(validate(clip, 69, 35)).toBe("");
	expect(
		validate({ ...clip, anchor_position: { x: 24, y: 10 } }, 69, 35),
	).toBeTruthy();
	expect(validate(clip, 70, 35)).toBeTruthy();
	expect(validate({ ...clip, frame_durations_ms: [10] }, 69, 35)).toBeTruthy();
	expect(
		[0, 49, 50, 249, 250, 349, 350].map((ms) => frameAt(clip, ms)),
	).toEqual([0, 0, 1, 1, 2, 2, 0]);
	expect(frameAt(clip, 700, undefined, false)).toBe(2);
	expect(frameAt(clip, 200, 10)).toBe(2);
	expect(approved({ ...clip, production_status: "needs_manual_review" })).toBe(
		false,
	);
	expect(approved({ ...clip, review_flags: ["manual"] })).toBe(false);
});
it("projects metadata and keeps shared Codex sources separate", () => {
	for (const [source, originator, provider] of [
		["cli", "codex_cli_rs", "Codex CLI"],
		["vscode", "Codex Desktop", "Codex Desktop"],
		["vscode", "other", "Codex"],
	]) {
		const a = adapter("Codex");
		a.line(
			JSON.stringify({
				type: "session_meta",
				payload: { id: "id", source, originator },
			}),
		);
		a.line(JSON.stringify(event(5)));
		a.line(JSON.stringify(event(5)));
		expect(a.result().events[0].provider).toBe(provider);
		expect(a.audit().duplicates).toBe(1);
	}
	const filtered = project(
		JSON.stringify({
			payload: {
				type: "user_message",
				message: "SECRET",
				content: [{ type: "text", text: "SECRET", input: "SECRET" }],
				output: "SECRET",
				instructions: "SECRET",
				cwd: "/SECRET",
			},
		}),
	);
	expect(filtered).not.toContain("SECRET");
});
import { fresh, record, trim, migrate } from "../apps/extension/lib/ledger";
import { browserSnapshot } from "../packages/shared/browser";
import { browserLines } from "../packages/humor-engine/browser";
it("deduplicates retries after rehydration and clips overlapping focused time", () => {
	const l = fresh(),
		now = new Date(2026, 9, 1, 13).getTime();
	const message = {
		kind: "event",
		action: "prompts",
		id: crypto.randomUUID(),
		estimate: 100,
	} as const;
	record(l, "ChatGPT", message, now);
	const restored = migrate(JSON.parse(JSON.stringify(l)));
	expect(record(restored, "ChatGPT", message, now)).toBe(false);
	expect(restored.data.days[0].visibleTokens).toBeNull();
	record(restored, "ChatGPT", { kind: "tick", ms: 5000 }, now);
	record(restored, "Claude", { kind: "tick", ms: 5000 }, now + 2000);
	expect(restored.data.days.map((r) => r.activeSeconds)).toEqual([5, 2]);
	expect(restored.data.days[1].prompts).toBeNull();
	expect(
		migrate({ version: 1, data: l.data }).prefs.sites.ChatGPT.enabled,
	).toBe(false);
	expect(() => migrate({ version: 777 })).toThrow();
});
it("trims browser aggregates and local keys together, and rejects injected fields", () => {
	const l = fresh();
	l.data.timezone = "Asia/Taipei";
	const now = Date.parse("2026-11-21T16:00:00Z");
	for (const t of [now - 1, now])
		record(
			l,
			"Claude",
			{ kind: "event", action: "edits", id: crypto.randomUUID() },
			t,
		);
	expect(l.data.days.map((d) => d.date)).toEqual(["2026-11-21", "2026-11-22"]);
	expect(
		browserSnapshot.safeParse({
			...l.data,
			days: [{ ...l.data.days[0], prompt: "private" }],
		}).success,
	).toBe(false);
	expect(
		browserSnapshot.safeParse({
			...l.data,
			days: [...l.data.days, ...l.data.days],
		}).success,
	).toBe(false);
	l.prefs.retention = 7;
	trim(l, now + 6 * 86400000);
	expect(l.data.days.length).toBe(1);
	expect(Object.keys(l.seen).length).toBe(1);
	expect(
		new Set(Object.values(browserLines).flat()).size,
	).toBeGreaterThanOrEqual(60);
});
it("keeps rejection categories independent of transcript fields", () => {
	const a = adapter("Codex");
	a.line("bad data");
	a.line(
		JSON.stringify({
			type: "session_meta",
			payload: { id: "PRIVATE", forked_from_id: "PRIVATE" },
		}),
	);
	expect(a.audit().issues).toEqual({ structure: 1, inheritedHistory: 1 });
	const b = adapter("Antigravity");
	b.line(JSON.stringify({ type: "usage", v: 1 }));
	expect(b.audit().issues).toEqual({ cacheVersion: 1 });
	const c = adapter("Claude Code");
	c.line(JSON.stringify({ type: "assistant", message: {} }));
	expect(c.audit().issues).toEqual({ claudeUsage: 1 });
});
it("keeps every canonical sheet opaque or transparent, cleanly keyed and singly composited", () => {
	const clips = all.filter((a) => a.asset_id.startsWith("cat-"));
	expect(clips).toHaveLength(13);
	for (const a of clips) {
		expect(
			composition(a, ["cosmetic-collar-purple", "cosmetic-bell-gold"]),
		).toEqual([a]);
		expect(a.anchor_position).toEqual({
			x: a.frame_width / 2,
			y: a.frame_height - 1,
		});
		const { data } = PNG.sync.read(readFileSync(a.filename));
		let bad = 0;
		for (let i = 0; i < data.length; i += 4) {
			const [r, g, b, alpha] = data.subarray(i, i + 4);
			if (
				alpha !== 0 &&
				(alpha !== 255 ||
					(g > 210 && r < 60 && b < 60) ||
					(r > 210 && g < 60 && b > 210))
			)
				bad++;
		}
		expect(bad).toBe(0);
		expect(frameAt(a, 120000)).toBe(
			a.loop_behavior === "loop" ? 0 : a.frame_count - 1,
		);
	}
});
import { PNG } from "pngjs";
import { social } from "../packages/humor-engine/social";
it("offers at least 60 unique local Hall lines", () => {
	expect(new Set(Object.values(social).flat()).size).toBeGreaterThanOrEqual(60);
});

import { interval, wrap } from "../apps/web/app/wrap";
import { registry, scenario } from "../packages/environment-engine";
import { betaLines } from "../packages/humor-engine/beta";
import { endpoint } from "../packages/shared/transport";
it("keeps historical local days separate and splits focused intervals on both clocks", () => {
	const l = fresh();
	l.data.timezone = "Asia/Taipei";
	record(
		l,
		"Claude",
		{ kind: "event", action: "prompts", id: crypto.randomUUID() },
		Date.parse(timestamp),
	);
	expect(l.data.days[0].date).toBe("2026-01-02");
	expect(l.utc?.days[0].date).toBe("2026-01-01");
	record(
		l,
		"Claude",
		{ kind: "tick", ms: 5000 },
		Date.parse("2026-01-02T00:00:02Z"),
	);
	expect(l.utc?.days.map((d) => d.activeSeconds)).toEqual([3, 2]);
	expect(l.data.days[0].activeSeconds).toBe(5);
	const old = { ...l, utc: undefined };
	record(
		old,
		"Gemini",
		{ kind: "tick", ms: 5000 },
		Date.parse("2026-01-02T16:00:01Z"),
	);
	expect(
		old.data.days
			.filter((d) => d.provider === "Gemini")
			.map((d) => d.activeSeconds),
	).toEqual([4, 1]);
	expect(migrate(old).utc?.days).toHaveLength(1);
});
it("does not assign undated cumulative usage to the next day", () => {
	const a = adapter("Codex");
	for (const row of [meta, { ...event(5), timestamp: "invalid" }, event(7)])
		a.line(JSON.stringify(row));
	expect(a.result().invalid).toBe(1);
	expect(
		total(aggregate(a.result().events, "UTC").days[0].models[0].tokens),
	).toBe(4);
});
it("keeps personal impact unknown, labels illustrative units and isolates boundaries", () => {
	for (const workload of ["Codex CLI", "ChatGPT", "Gemini", "Claude", "token"])
		expect(impact(workload)).toMatchObject({
			coverage: 0,
			directMl: null,
			indirectMl: null,
			wh: null,
			gCO2e: null,
		});
	expect(registry[0].basis).toMatch(/Median/);
	expect(scenario(0, 100, 30)).toMatchObject({
		directMl: 780,
		indirectMl: null,
		label: expect.stringMatching(/Hypothetical/),
	});
	expect(scenario(1, 100, 1)).toMatchObject({
		wh: 290,
		directMl: 97,
		indirectMl: 1100,
		gCO2e: 150,
	});
	expect(registry[1].boundary).toContain("US sites only");
	for (const n of [0, 1.5, NaN, 100001])
		expect(() => scenario(1, n, 1)).toThrow();
	expect(new Set(betaLines).size).toBeGreaterThanOrEqual(40);
});
it("Wrapped honors Monday weeks and leap years without fabricating missing data", () => {
	expect(interval("2026-01-01", "Weekly")).toEqual([
		"2025-12-29",
		"2026-01-04",
	]);
	const empty = wrap(null, null, "2024-02-29", "Yearly");
	expect(empty.cells).toHaveLength(366);
	expect(empty).toMatchObject({
		tokens: null,
		prompts: null,
		cost: null,
		models: null,
	});
	const row = {
		date: "2024-02-29",
		source: "browser" as const,
		provider: "Claude",
		models: [42],
		prompts: 4,
		tokens: null,
		cost: null,
		incomplete: false,
	};
	expect(
		wrap(null, null, row.date, "Monthly", [
			row,
			{ ...row, provider: "Gemini" },
		]),
	).toMatchObject({
		favorite: "Claude + Gemini",
		models: 1,
		prompts: 8,
		last: row.date,
	});
});
it("restricts upload destinations and isolates deployment secrets", () => {
	for (const bad of [
		"http://example.com",
		"https://a:b@example.com",
		"https://example.com/path",
		"https://example.com?x=2",
		"file:///tmp",
	])
		expect(() => endpoint(bad)).toThrow();
	expect(endpoint("https://hq.example")).toBe("https://hq.example/api/device");
	expect(
		JSON.parse(readFileSync("apps/web/vercel.json", "utf8")).installCommand,
	).toContain("--frozen-lockfile");
	const env = readFileSync("apps/web/.env.example", "utf8")
		.split("\n")
		.filter((l) => l && !l.startsWith("#"));
	for (const line of env)
		expect(line).toMatch(/^(SUPABASE|TOKENCAT)_[A-Z_]+=$/);
});

it("does not lose a new cumulative counter when previous rows omit optional totals", () => {
	const a = adapter("Codex");
	const duplicate = event(5);
	Object.assign(duplicate.payload.info.total_token_usage, { total_tokens: 10 });
	for (const row of [meta, event(5), duplicate, event(7)])
		a.line(JSON.stringify(row));
	expect(a.result().events).toHaveLength(2);
});
