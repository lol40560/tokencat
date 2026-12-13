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
			"Local only. discover | scan --consent [--codex DIR] [--claude DIR] [--antigravity DIR] [--tz ZONE] [--file NEW.local.json] [--queue]\nRead all plain JSONL under selected roots. With no flags, use configured CODEX_HOME and CLAUDE_CONFIG_DIR.\nimport | export --file FILE · doctor · clear --yes",
		);
		return;
	}
	if (cmd === "doctor") {
		console.log({
			node: process.version,
			localOnly: true,
			snapshot: existsSync(file),
			queued: existsSync(queue),
		});
		return;
	}
	if (cmd === "clear" && v.yes) {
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
	if (!v.consent || !["discover", "scan"].includes(cmd)) {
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
	let reused = 0;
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
			console.log(provider, "Unavailable");
			continue;
		}
		const list = [...files(dir)];
		console.log(provider, list.length, "JSONL candidates");
		if (cmd === "discover") continue;
		for (const f of list) {
			const s = lstatSync(f),
				key = hash([2, provider, resolve(f), s.size, s.ctimeMs, s.ino]);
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
			next[key] = parser.result();
		}
	}
	if (cmd === "discover") return;
	const result = aggregate(
		Object.values(next).flatMap((x) => x.events),
		timezone,
	);
	console.log({
		reused,
		invalid: Object.values(next).reduce((n, x) => n + x.invalid, 0),
		dailyGroups: result.days.length,
	});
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
}
run().catch(() => {
	console.error(
		"Operation failed. Check source format, timezone, access and whether the output already exists.",
	);
	process.exitCode = 1;
});
