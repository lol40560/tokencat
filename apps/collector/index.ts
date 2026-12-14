import {
	createReadStream,
	existsSync,
	lstatSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	renameSync,
	writeFileSync,
	rmSync,
} from "node:fs";
import { feed } from "./feed";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import { homedir } from "node:os";
import { aggregate, type Event } from "../../packages/core";
import { adapter, hash } from "../../packages/providers";
import { snapshot, type Provider } from "../../packages/shared";
const root = resolve(process.env.TOKENCAT_HOME || join(homedir(), ".tokencat"));
function save(file: string, data: unknown) {
	const tmp = `${file}.${process.pid}.tmp`;
	writeFileSync(tmp, JSON.stringify(data), { flag: "wx", mode: 0o600 });
	renameSync(tmp, file);
}
function* files(dir: string): Generator<string> {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const f = join(dir, entry.name);
		if (entry.isDirectory()) yield* files(f);
		else if (entry.isFile() && f.endsWith(".jsonl")) yield f;
	}
}
async function run() {
	const {
		positionals: [cmd],
		values: v,
	} = parseArgs({
		allowPositionals: true,
		options: {
			help: { type: "boolean" },
			consent: { type: "boolean" },
			codex: { type: "string" },
			claude: { type: "string" },
			antigravity: { type: "string" },
			tz: { type: "string" },
			file: { type: "string" },
			queue: { type: "boolean" },
			yes: { type: "boolean" },
		},
	});
	const file = join(root, "snapshot.json"),
		queue = join(root, "pending.json"),
		cache = join(root, "cache-v1.json");
	if (v.help || !cmd) {
		console.log(
			"Local by default. pair --consent (stdin) | disconnect | retry | discover | scan | audit --consent [--codex DIR] [--claude DIR] [--antigravity DIR] [--tz ZONE] [--file NEW.local.json] [--queue]\nRead all plain JSONL under selected roots. With no flags, use configured CODEX_HOME and CLAUDE_CONFIG_DIR.\nimport | export --file FILE · doctor · clear --yes",
		);
		return;
	}
	if (["pair", "disconnect", "retry"].includes(cmd)) {
		if (cmd === "pair" && !v.consent) throw Error();
		mkdirSync(root, { recursive: true, mode: 0o700 });
		await feed(root, cmd, save);
		return;
	}
	if (cmd === "doctor") {
		await feed(root, cmd, save);
		console.log({
			node: process.version,
			localOnly: !existsSync(join(root, "connection.private.json")),
			snapshot: existsSync(file),
			queued: existsSync(queue),
		});
		return;
	}
	if (cmd === "clear" && v.yes) {
		await feed(root, cmd, save);
		for (const f of [file, queue, cache]) rmSync(f, { force: true });
		return;
	}
	if (cmd === "export" || cmd === "import") {
		if (!v.file) throw Error();
		const importing = cmd === "import";
		const data = snapshot.parse(
			JSON.parse(readFileSync(importing ? v.file : file, "utf8")),
		);
		mkdirSync(root, { recursive: true, mode: 0o700 });
		if (importing) {
			save(file, data);
			rmSync(queue, { force: true });
		} else
			writeFileSync(v.file, JSON.stringify(data), { mode: 0o600, flag: "wx" });
		return;
	}
	if (!v.consent || !["discover", "scan", "audit"].includes(cmd)) {
		console.error(
			"Specify scan or discover with --consent and --codex DIR, --claude DIR or --antigravity DIR. Local JSONL only.",
		);
		process.exitCode = 2;
		return;
	}
	const sources: [Provider, string | undefined][] = [
		[
			"Claude Code",
			v.claude ??
				(process.env.CLAUDE_CONFIG_DIR &&
					join(process.env.CLAUDE_CONFIG_DIR, "projects")),
		],
		[
			"Codex",
			v.codex ??
				(process.env.CODEX_HOME && join(process.env.CODEX_HOME, "sessions")),
		],
		["Antigravity", v.antigravity],
	];
	const explicit = !!(v.codex || v.claude || v.antigravity);
	const timezone = new Intl.DateTimeFormat("en", {
		timeZone: v.tz,
	}).resolvedOptions().timeZone;
	type Cache = Record<string, { events: Event[]; invalid: number }>;
	const old: Cache =
			cmd === "scan" && existsSync(cache)
				? JSON.parse(readFileSync(cache, "utf8"))
				: {},
		next: Cache = {};
	let reused = 0,
		unavailable = false;
	const audits: ReturnType<ReturnType<typeof adapter>["audit"]>[] = [];

	for (const [provider, dir] of sources) {
		if (
			explicit &&
			!(provider === "Codex"
				? v.codex
				: provider === "Claude Code"
					? v.claude
					: v.antigravity)
		)
			continue;
		if (!dir || !existsSync(dir) || !lstatSync(dir).isDirectory()) {
			if (dir) unavailable = true;
			console.log(provider, "Unavailable");
			continue;
		}
		const list = [...files(dir)];
		const before = Object.keys(next).length;
		console.log(provider, list.length, "JSONL candidates");
		if (cmd === "discover") continue;
		for (const f of list) {
			const s = lstatSync(f),
				key = hash([6, provider, resolve(f), s.size, s.ctimeMs, s.ino]);
			if (old[key]) {
				next[key] = old[key];
				reused++;
				continue;
			}
			const parser = adapter(provider);
			for await (const line of createInterface({
				input: createReadStream(f),
				crlfDelay: Infinity,
			}))
				if (line.trim()) parser.line(line);
			const result = parser.result();
			if (cmd === "audit") {
				const audit = parser.audit();
				if (provider !== "Codex") audit.client = provider;
				audits.push(audit);
			}
			next[key] = result;
		}
		// A directory containing only unrelated or unrecognized JSONL is missing coverage.
		if (
			!Object.values(next)
				.slice(before)
				.some((x) => x.events.length)
		)
			unavailable = true;
	}
	if (cmd === "discover") return;
	const result = aggregate(
		Object.values(next).flatMap((x) => x.events),
		timezone,
	);
	if (unavailable || Object.values(next).some((x) => x.invalid))
		result.incomplete = true;
	snapshot.parse(JSON.parse(JSON.stringify(result)));
	console.log({
		reused,
		invalid: Object.values(next).reduce((n, x) => n + x.invalid, 0),
		dailyGroups: result.days.length,
	});
	if (cmd === "audit") {
		const events = Object.values(next).flatMap((x) => x.events);
		if (audits.length)
			for (const client of new Set(audits.map((a) => a.client))) {
				const group = audits.filter((x) => x.client === client);
				console.log(client, {
					hints: [...new Set(group.flatMap((g) => [...g.hints]))],
					issues: group.reduce<Record<string, number>>((stats, g) => {
						for (const [key, value] of Object.entries(g.issues))
							stats[key] = (stats[key] ?? 0) + value;
						return stats;
					}, {}),
					files: group.length,
					duplicates: group.reduce((a, x) => a + x.duplicates, 0),
					subagents: group.reduce((a, x) => a + x.subagents, 0),
					forks: group.reduce((a, x) => a + x.forks, 0),
					cumulative: group.reduce((a, x) => a + x.cumulativeRows, 0),
				});
			}
		const counters = audits.flatMap((x) => [...x.last]);
		const last = new Map(counters);
		console.log({ duplicateSessionFiles: counters.length - last.size });
		let mismatches = 0,
			incomplete = 0;
		for (const [id, expected] of last) {
			const rows = events.filter((e) => e.session === id && e.tokens);
			const tokens = [...new Map(rows.map((e) => [e.key, e.tokens])).values()];
			if (
				(["input", "output", "cached", "reasoning"] as const).some(
					(k) => expected[k] === null || tokens.some((t) => t?.[k] == null),
				)
			) {
				incomplete++;
				continue;
			}
			if (
				(["input", "output", "cached", "reasoning"] as const).some(
					(k) =>
						expected[k] !== null &&
						tokens.reduce((a, t) => a + Number(t?.[k]), 0) !== expected[k],
				)
			)
				mismatches++;
		}
		console.log({
			sessionsChecked: last.size - incomplete,
			incomplete,
			mismatches,
		});
		for (const provider of new Set(events.map((e) => e.provider))) {
			const selected = events.filter((e) => e.provider === provider);
			const rows = result.days.filter((d) => d.provider === provider),
				models = rows.flatMap((d) => d.models);
			console.log({
				provider,
				days: rows.length,
				models: [...new Set(models.map((m) => m.model))],
				fieldsPresent: (
					["input", "output", "cached", "reasoning"] as const
				).filter((k) => models.some((m) => m.tokens[k] !== null)),
				duplicateEvents:
					selected.length - new Set(selected.map((e) => e.key)).size,
			});
		}
		return;
	}
	if (!result.days.length) {
		console.error("No compatible records. Existing snapshot retained.");
		process.exitCode = 1;
		return;
	}
	mkdirSync(root, { recursive: true, mode: 0o700 });
	if (v.file)
		writeFileSync(v.file, JSON.stringify(result), { mode: 0o600, flag: "wx" });
	save(cache, next);
	save(file, result);
	if (v.queue) save(queue, result);
	else rmSync(queue, { force: true });
	if (existsSync(join(root, "connection.private.json"))) {
		const utc = aggregate(
			Object.values(next).flatMap((x) => x.events),
			"UTC",
		);
		if (result.incomplete) utc.incomplete = true;
		const sources = new Map<string, Set<string>>();
		for (const { events } of Object.values(next))
			for (const e of events) {
				const id = new Date(e.time).toISOString().slice(0, 10) + e.provider;
				if (!sources.has(id)) sources.set(id, new Set());
				sources.get(id)?.add(e.session);
			}
		await feed(
			root,
			cmd,
			save,
			utc,
			Object.fromEntries(
				[...sources].map(([id, s]) => [id, hash([...s].sort())]),
			),
		);
	}
}
run().catch(() => {
	console.error(
		"Operation failed. Check source format, timezone, access and whether the output already exists.",
	);
	process.exitCode = 1;
});
