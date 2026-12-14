import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { algorithm, pair, flush } from "../packages/shared/transport.ts";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import {
	mkdtempSync,
	statSync,
	writeFileSync,
	rmSync,
	mkdirSync,
} from "node:fs";
import { chromium } from "@playwright/test";
const root = "http://127.0.0.1:3377";
const url = "http://127.0.0.1:54321";
const anon = process.env.SUPABASE_PUBLISHABLE_KEY,
	secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
assert(anon && secret && process.env.SUPABASE_URL === url);
const config = await (await fetch(`${root}/api/hall`)).json();
assert(
	config.url === url &&
		config.key === anon &&
		!JSON.stringify(config).includes(secret),
);
const sql = (q) =>
	execFileSync(
		"docker",
		[
			"exec",
			"supabase_db_tokencat-hall",
			"psql",
			"-U",
			"postgres",
			"-At",
			"-v",
			"ON_ERROR_STOP=1",
			"-c",
			q,
		],
		{ encoding: "utf8" },
	).trim();
const ids = [];
const uuid = () => crypto.randomUUID();
const date = new Date().toISOString().slice(0, 10);
let checks = 0;
function ok(label) {
	checks++;
	console.log("PASS", label);
}
function backend(path, token = anon, body, method = body ? "POST" : "GET") {
	return fetch(url + path, {
		method,
		headers: {
			apikey: token === secret ? secret : anon,
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json",
		},
		body: body && JSON.stringify(body),
	});
}
async function user() {
	const email = `fixture-${uuid()}@example.test`,
		password = uuid();
	const res = await backend("/auth/v1/admin/users", secret, {
		email,
		password,
		email_confirm: true,
	});
	assert.equal(res.status, 200);
	const { id } = await res.json();
	assert(/^[a-f0-9-]{36}$/.test(id));
	ids.push(id);
	const login = await backend("/auth/v1/token?grant_type=password", anon, {
		email,
		password,
	});
	assert.equal(login.status, 200);
	return { email, password, id, t: (await login.json()).access_token };
}
async function api(who, op, data = {}, status = 200) {
	const response = await fetch(`${root}/api/hall`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...(who ? { Authorization: `Bearer ${who.t}` } : {}),
		},
		body: JSON.stringify({ op, data }),
	});
	const v = await response.json();
	if (status)
		assert.equal(
			response.status,
			status,
			`${op}: ${response.status} ${v?.error || ""}`,
		);
	return status ? v : response.status;
}
const board = {
	metric: "tokens",
	period: "week",
	scope: "All",
	term: "",
	offset_rows: 0,
};
const profile = {
	handle: "fixture_mochi",
	bio: "Synthetic local test <script>alert(1)</script>",
	faction: "Codex",
	title: "Tab Keeper",
	public: true,
	ranking: true,
	card: true,
	retention: 30,
	share: [
		"tokens",
		"prompts",
		"cost",
		"codex",
		"models",
		"gravity",
		"claude",
		"focus",
		"providers",
		"heatmap",
		"achievements",
	],
};
const model = {
	model: "gpt-5-mini",
	tokens: { input: 4200, cached: 200, output: 800, reasoning: null },
};
const agent = {
	version: 1,
	timezone: "UTC",
	days: [
		{
			date,
			provider: "Codex Desktop",
			prompts: 12,
			sessions: 2,
			models: [model],
		},
	],
};
const browser = {
	kind: "tokencat.browser",
	version: 1,
	timezone: "UTC",
	days: [
		{
			provider: "Claude",
			date,
			prompts: 8,
			edits: null,
			regenerations: null,
			starts: 8,
			completions: 8,
			activeSeconds: 123,
			visibleTokens: 4242,
			models: [],
		},
	],
};
const packet = (device, revision = 1) => ({
	version: 1,
	device,
	revision,
	batch: uuid(),
	agent,
	browser,
});
const approve = (who) =>
	sql(`update public.hall_days set approved=true where user_id='${who.id}'`);
let chrome;
try {
	assert.equal(sql("select enabled from tc.rank_gate"), "f");
	assert.equal(
		sql("select count(*) from auth.users"),
		"0",
		"Disposable empty test stack required",
	);
	const a = await user(),
		b = await user(),
		c = await user();
	await api(null, "account", {}, 401);
	assert(!(await backend("/rest/v1/profiles")).ok);
	ok("anonymous owner access denied");
	assert.equal((await api(a, "account")).profile.is_public, false);
	assert.equal((await api(b, "account")).preferences.sync_enabled, false);
	assert.equal((await backend("/rest/v1/profiles", a.t)).status, 200);
	const mine = await (await backend("/rest/v1/profiles", a.t)).json();
	assert.deepEqual(
		mine.map((v) => v.user_id),
		[a.id],
	);
	ok("authenticated owner and private defaults");
	assert.deepEqual(
		await (await backend(`/rest/v1/profiles?user_id=eq.${a.id}`, b.t)).json(),
		[],
	);
	assert(!(await backend("/rest/v1/profiles", a.t, { user_id: b.id })).ok);
	assert(
		!(
			await backend("/rest/v1/rpc/hall_write", b.t, {
				actor: a.id,
				op: "consent",
				payload: {},
			})
		).ok,
	);
	ok("RLS isolation, direct writes and RPC impersonation denied");
	await api(a, "register", {}, 409);
	await api(a, "consent");
	const device = (await api(a, "register")).device;
	const item = packet(device);
	await api(b, "consent");
	await api(b, "sync", item, 409);
	ok("device consent and foreign device denial");
	await api(a, "settings", {
		...profile,
		public: false,
		ranking: false,
		card: false,
	});
	await api(b, "settings", profile, 409);
	assert.equal(await api(null, "sheet", profile.handle), null);
	ok("unique username and private profile hidden");
	for (const change of [
		{ agent: { ...agent, prompt: "PRIVATE" } },
		{ version: 2 },
		{ agent: { ...agent, days: [{ ...agent.days[0], prompts: -1 }] } },
		{
			agent: {
				...agent,
				days: [{ ...agent.days[0], models: [{ ...model, model: "PRIVATE" }] }],
			},
		},
		{
			browser: {
				...browser,
				days: [{ ...browser.days[0], visibleTokens: -2 }],
			},
		},
	])
		await api(a, "sync", { ...item, ...change }, 400);
	await api(
		a,
		"sync",
		{
			...item,
			agent: { ...agent, days: [{ ...agent.days[0], prompts: 5000000 }] },
		},
		409,
	);
	ok(
		"unknown schemas, arbitrary models, text, negatives and DB bounds rejected",
	);
	assert.equal((await api(a, "sync", item)).revision, 1);
	assert.equal((await api(a, "sync", item)).duplicate, true);
	await api(a, "sync", { ...item, revision: 2 }, 409);
	await api(a, "sync", packet(device), 409);
	ok("idempotent retries and stale or altered replay rejection");
	const both = await Promise.all(
		[packet(device, 2), packet(device, 2)].map((value) =>
			api(a, "sync", value, null),
		),
	);
	assert.deepEqual(both.sort(), [200, 409]);
	ok("serialized concurrent uploads");
	const second = (await api(a, "register")).device;
	await api(a, "sync", {
		...packet(second),
		agent: {
			...agent,
			timezone: "Asia/Taipei",
			days: [{ ...agent.days[0], prompts: 19 }],
		},
	});
	const mixed = await api(a, "account");
	assert(mixed.days.some((d) => d.zone === "Asia/Taipei" && d.prompts === 19));
	assert.deepEqual(
		mixed.calendar.filter((d) => d.source === "agent").map((d) => d.prompts),
		[12],
	);
	ok(
		"legacy local calendar kept without masking an independent UTC representation",
	);
	await api(a, "settings", profile);
	assert.equal((await api(null, "board", board)).total, 0);
	assert.equal((await api(null, "sheet", profile.handle)).metrics.length, 0);
	ok("no automatic promotion of experimental metrics");
	approve(a);
	assert.equal((await api(null, "board", board)).total, 0);
	sql("update tc.rank_gate set enabled=true");
	assert.equal((await api(null, "board", board)).total, 0);
	sql("update tc.adapters set validated=true");
	ok("competition off by default, local fixture gate only");
	const ranks = await api(a, "board", board);
	assert.equal(ranks.mine, 1);
	assert.equal(ranks.rows[0].score, 5000);
	assert.equal(
		(await api(a, "board", { ...board, metric: "prompts" })).rows[0].score,
		8,
	);
	assert.equal(
		(await api(a, "board", { ...board, metric: "models" })).rows[0].score,
		1,
	);
	assert.equal(
		(await api(a, "board", { ...board, metric: "focus" })).rows[0].score,
		123,
	);
	ok("cross-device overlap, model union and distinct sources");
	const bd = (await api(b, "register")).device;
	await api(b, "settings", {
		...profile,
		handle: "fixture_tab",
		faction: "Claude",
		share: ["tokens"],
	});
	await api(b, "sync", packet(bd));
	approve(b);
	await api(c, "consent");
	const cd = (await api(c, "register")).device;
	await api(c, "settings", {
		...profile,
		handle: "fixture_cat",
		faction: "Gemini",
	});
	await api(c, "sync", {
		...packet(cd),
		agent: { ...agent, incomplete: true },
	});
	approve(c);
	assert.equal((await api(a, "board", board)).total, 2);
	await api(c, "sync", {
		...packet(cd, 2),
		agent: { ...agent, days: [{ ...agent.days[0], prompts: 7000 }] },
	});
	approve(c);
	assert.equal((await api(a, "board", board)).total, 2);
	ok("incomplete and suspicious submissions excluded");
	for (const period of ["day", "week", "month", "all"]) {
		const x = await api(null, "board", { ...board, period });
		assert.deepEqual(
			x.rows.map((r) => r.place),
			[1, 1],
		);
		assert.equal(x.rows[0].handle, profile.handle);
	}
	assert.equal((await api(null, "board", { ...board, term: "tab" })).total, 1);
	assert.equal(
		(await api(null, "board", { ...board, scope: "Codex Desktop" })).total,
		1,
	);
	assert.equal(
		(await api(null, "board", { ...board, offset_rows: 10 })).rows.length,
		0,
	);
	ok("periods, stable ties, search, paging and provider opt-in");
	const s = await api(null, "sheet", "fixture_tab");
	assert.equal(s.providers, null);
	assert.equal(s.heatmap, null);
	assert.equal(s.metrics.length, 1);
	assert(!JSON.stringify(s).includes(b.id));
	const card = `${root}/api/card/fixture_mochi.svg`;
	const art = await fetch(card);
	assert.equal(art.status, 200);
	assert.match(art.headers.get("cache-control"), /no-store/);
	const svg = await art.text();
	assert(
		svg.includes("data:image/png;base64,") &&
			!svg.includes("<script") &&
			!svg.includes(device),
	);
	ok("profile allowlist and deterministic card");
	await api(b, "inflation", profile.handle);
	await api(b, "block", profile.handle);
	assert.equal(await api(b, "sheet", profile.handle), null);
	assert.equal((await api(b, "board", board)).total, 1);
	await api(b, "unblock", profile.handle);
	ok("block, report and unblock");
	await api(a, "settings", { ...profile, ranking: false, card: false });
	const without = await api(null, "sheet", profile.handle);
	assert.equal(without.metrics.find((m) => m.metric === "tokens").score, 5000);
	assert(without.metrics.every((m) => m.place === null));
	assert.equal((await fetch(card)).status, 404);
	assert.equal((await api(null, "board", board)).total, 1);
	await api(a, "settings", {
		...profile,
		bio: "Local QA fixture · Collecting tabs and compiling excuses.",
	});
	ok("independent profile metrics, ranking consent and card consent");
	assert.equal(
		(await api(a, "account")).combined.find((x) => x.source === "agent").tokens,
		5000,
	);
	const dated = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
	const history = {
		...packet(second, 2),
		agent: {
			...agent,
			days: [
				{ ...agent.days[0], date: dated, provider: "Claude Code" },
				{ ...agent.days[0], date: dated, provider: "Antigravity" },
			],
		},
	};
	await api(a, "sync", history);
	approve(a);
	for (const metric of ["claude", "gravity", "cost", "codex"]) {
		assert(
			(await api(null, "board", { ...board, period: "all", metric })).rows.some(
				(r) => r.handle === profile.handle && r.score > 0,
			),
		);
	}
	const trimmed = await api(a, "settings", {
		...profile,
		retention: 7,
		bio: "Local QA fixture · Collecting tabs and compiling excuses.",
	});
	assert(!trimmed.days.some((d) => d.day === dated));
	ok("private reconciliation, all event families and retention");
	await api(b, "sync", {
		...packet(bd, 2),
		agent: {
			...agent,
			days: [
				{
					...agent.days[0],
					models: [{ ...model, tokens: { ...model.tokens, input: 2900 } }],
				},
			],
		},
	});
	approve(b);
	await api(c, "sync", {
		...packet(cd, 3),
		agent: {
			...agent,
			days: [
				{
					...agent.days[0],
					models: [{ ...model, tokens: { ...model.tokens, input: 800 } }],
				},
			],
		},
	});
	approve(c);
	const shots = "test-results/hall";
	mkdirSync(shots, { recursive: true });
	chrome = await chromium.launch();
	const page = await chrome.newPage();
	page.setDefaultTimeout(6500);
	for (const width of [1280, 360]) {
		await page.setViewportSize({ width, height: 1200 });
		await page.goto(`${root}/leaderboard`);
		await page.locator("tbody tr").first().waitFor();
		assert(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		await page.screenshot({
			path: `${shots}/Arena-${width}.png`,
			fullPage: true,
		});
		if (width === 1280) {
			const room = page.locator(".world canvas");
			await room.evaluate((el) =>
				el.setAttribute("data-fixture-canvas", "same"),
			);
			await page.locator('tbody a[href="/u/fixture_mochi"]').click();
			assert.equal(await room.getAttribute("data-fixture-canvas"), "same");
			assert.equal(new URL(page.url()).pathname, "/u/fixture_mochi");
		} else await page.goto(`${root}/u/fixture_mochi`);
		await page.locator(".arc-map").waitFor();
		assert(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		await page.screenshot({
			path: `${shots}/Character-${width}.png`,
			fullPage: true,
		});
	}
	await page.setViewportSize({ width: 720, height: 420 });
	await page.goto(card);
	await page.screenshot({
		path: `${shots}/Card.png`,
		clip: { x: 0, y: 0, width: 640, height: 240 },
	});
	ok("desktop and mobile real DB renders with local fixtures");
	await api(a, "hide");
	assert.equal((await fetch(card)).status, 404);
	assert.equal((await api(null, "board", board)).total, 2);
	ok("immediate removal of rankings and card");
	await api(a, "revoke", { device });
	await api(a, "sync", packet(device, 3), 409);
	assert.equal((await api(a, "withdraw")).days.length, 0);
	await api(a, "sync", packet(second, 2), 409);
	ok("revoked devices and consent withdrawal");
	const owner = await user();
	await api(owner, "pair", "agent", 409);
	await api(owner, "consent");
	const keys = await crypto.subtle.generateKey(algorithm, false, [
		"sign",
		"verify",
	]);
	const { code } = await api(owner, "pair", "browser");
	const connection = await pair(root, "browser", code, keys);
	await assert.rejects(pair(root, "browser", code, keys));
	const save = async () => {};
	const real = globalThis.fetch;
	let replay;
	try {
		globalThis.fetch = async (endpoint, opts) => {
			replay = opts;
			const response = await real(endpoint, opts);
			assert.equal(response.status, 200);
			throw Error("lost ack");
		};
		await flush(connection, keys.privateKey, browser, save);
	} finally {
		globalThis.fetch = real;
	}
	assert.equal(connection.status, "Queued");
	assert(replay);
	const forged = JSON.parse(replay.body);
	forged.message += " ";
	assert.equal(
		(
			await fetch(`${root}/api/device`, {
				...replay,
				body: JSON.stringify(forged),
			})
		).status,
		401,
	);
	await flush(connection, keys.privateKey, browser, save);
	await flush(connection, keys.privateKey, browser, save);
	assert.equal(connection.revision, 1);
	const more = { ...browser, days: [{ ...browser.days[0], prompts: 11 }] };
	await flush(connection, keys.privateKey, more, save);
	assert.equal(connection.revision, 2);
	ok(
		"one-use pairing, tampering denial, lost acknowledgement, idempotency and incremental update",
	);
	const dir = resolve("apps/extension/.output/chrome-mv3");
	const ctx = await chromium.launchPersistentContext("", {
		headless: true,
		channel: "chromium",
		args: [
			`--disable-extensions-except=${dir}`,
			`--load-extension=${dir}`,
			"--disable-background-networking",
		],
	});
	try {
		const sw =
			ctx.serviceWorkers()[0] ??
			(await ctx.waitForEvent("serviceworker", { timeout: 6000 }));
		const ui = await ctx.newPage();
		ui.setDefaultTimeout(5000);
		await ui.goto(new URL("options.html", sw.url()).href);
		await ui.getByText("Local only", { exact: true }).first().waitFor();
		await ui.evaluate(async (utc) => {
			const { ledger } = await chrome.storage.local.get("ledger");
			ledger.utc = utc;
			ledger.prefs.sites.Claude.enabled = true;
			await chrome.storage.local.set({ ledger });
		}, browser);
		await ui
			.getByLabel("One-time code")
			.fill((await api(owner, "pair", "browser")).code);
		await ui.getByText("Connect and upload").click();
		await ui.getByText(/Synced/).waitFor();
		assert.equal((await api(owner, "account")).combined[0].prompts, 19);
		await ui.screenshot({ path: `${shots}/Connection.png`, fullPage: true });
	} finally {
		await ctx.close();
	}
	ok(
		"packaged Chromium options and independent signed devices add on same UTC day",
	);
	await api(owner, "revoke", { device: connection.device });
	await flush(connection, keys.privateKey, browser, save);
	assert.equal(connection.status, "Revoked");
	assert.equal((await api(owner, "account")).combined[0].prompts, 8);
	ok("revoked key denied and only its totals removed");
	const tmp = mkdtempSync(join(tmpdir(), "tc-beta-"));
	try {
		const logs = join(tmp, "logs");
		mkdirSync(logs);
		const records = [
			{ type: "session_meta", payload: { id: "fixture" } },
			{ type: "turn_context", payload: { model: "gpt-5-mini" } },
			{
				type: "event_msg",
				timestamp: `${date}T17:00:00Z`,
				payload: {
					type: "token_count",
					info: { total_token_usage: { input_tokens: 7, output_tokens: 3 } },
				},
			},
		];
		writeFileSync(
			join(logs, "test.jsonl"),
			records.map((x) => JSON.stringify(x)).join("\n"),
		);
		for (const k of ["first", "mirror"]) {
			const home = join(tmp, k);
			const cli = (args, input = "") =>
				execFileSync(
					process.execPath,
					["--import", "tsx", "apps/collector/index.ts", ...args],
					{
						input,
						encoding: "utf8",
						env: {
							PATH: process.env.PATH,
							HOME: tmp,
							TOKENCAT_HOME: home,
							TOKENCAT_HQ_ORIGIN: root,
						},
					},
				);
			cli(["pair", "--consent"], (await api(owner, "pair", "agent")).code);
			assert.equal(
				statSync(join(home, "connection.private.json")).mode & 511,
				384,
			);
			for (let j = 0; j < 2; j++)
				assert.match(
					cli(["scan", "--consent", "--codex", logs, "--tz", "Asia/Taipei"]),
					/Synced revision 1/,
				);
			cli(["clear", "--yes"]);
		}
		const state = await api(owner, "account");
		assert.equal(state.days.length, 3);
		assert.equal(state.combined.find((x) => x.source === "agent").tokens, 10);
		await api(owner, "withdraw");
	} finally {
		rmSync(tmp, { recursive: true, force: true });
	}
	ok("collector CLI sync, owner-only key, copied session lineage counted once");

	await page.setViewportSize({ width: 1180, height: 1600 });
	await page.goto(`${root}/profile`);
	await page.getByLabel("Email").fill(a.email);
	await page.getByLabel("Password").fill(a.password);
	await page.getByRole("button", { name: "Sign in", exact: true }).click();
	await page.getByText("Allow private cloud sync").waitFor();
	await page.getByText("Allow private cloud sync").click();
	await page.getByText("Register this device").click();
	await page.getByText("Upload agent").waitFor();
	await page.evaluate(
		(data) => localStorage.setItem("tc:data", JSON.stringify(data)),
		agent,
	);
	await page.context().setOffline(true);
	await page.getByText("Upload agent").click();
	await page.getByText(/Pending ·/).waitFor();
	await page.context().setOffline(false);
	await page.getByText(/Sync complete/).waitFor();
	await page.getByText(/Device 1 · v1/).waitFor();
	await page.screenshot({ path: `${shots}/Account.png`, fullPage: true });
	await page.goto(`${root}/wrapped`);
	await page.getByRole("button", { name: "Use synced UTC days" }).click();
	await page
		.getByText(/Recorded agent tokens · 5,000/)
		.waitFor({ timeout: 5000 });
	await page.getByLabel(/Include my public/).check();
	await page.getByLabel(/Export this summary/).check();
	await page.getByText("Save PNG").click();
	await page.getByText(/Export failed/).waitFor({ timeout: 4000 });
	ok("private calendar projection and profile link refusal");
	await chrome.close();
	ok("email login and actual offline queue recovery");
	let limit = 0;
	for (let i = 0; i < 43; i++) {
		limit = await api(c, "account", {}, null);
		if (limit === 429) break;
	}
	assert.equal(limit, 429);
	await api(c, "withdraw");
	ok("write rate limiting with privacy escape");
	await api(b, "delete", "DELETE");
	assert.equal(
		sql(`select count(*) from public.profiles where user_id='${b.id}'`),
		"0",
	);
	assert.equal((await api(null, "board", board)).total, 0);
	ok("account cascade and public removal");
} finally {
	if (ids.length)
		sql(
			"update tc.rank_gate set enabled=false;update tc.adapters set validated=false",
		);
	await chrome?.close();
	for (const id of ids)
		await backend(`/auth/v1/admin/users/${id}`, secret, undefined, "DELETE");
	assert.equal(
		sql(
			`select count(*) from auth.users where id::text=any(string_to_array('${ids.join(",")}',','))`,
		),
		"0",
	);
}
console.log(checks, "checks passed. Local synthetic users deleted.");
