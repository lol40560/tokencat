import { project } from "./project";
import { createHash } from "node:crypto";
import type { Event } from "../core";
import { metrics, safeModel, type Provider, type Metrics } from "../shared";
export const hash = (v: unknown) =>
	createHash("sha256").update(JSON.stringify(v)).digest("hex");
function num(n: unknown) {
	if (n == null) return null;
	if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0) throw Error();
	return n;
}
function add(...ns: unknown[]) {
	const values = ns.map(num);
	return values.every((n) => n !== null)
		? values.reduce((a, b) => a + b, 0)
		: null;
}
export function adapter(provider: Provider) {
	const events: Event[] = [];
	let session = "",
		model: unknown,
		previous: Metrics | undefined,
		invalid = 0;
	let fork = false;
	const issues: Record<string, number> = {};
	const hints = new Set<string>();
	let stage = "structure";
	let client = "Unclassified",
		duplicates = 0,
		subagents = 0,
		forks = 0,
		cumulativeRows = 0;
	const last = new Map<string, Metrics>();
	const counters = new Set<string>();
	function line(raw: string) {
		try {
			stage = "structure";
			const r = JSON.parse(project(raw)),
				p = r.payload;
			stage = [
				"event_msg",
				"session_meta",
				"turn_context",
				"user",
				"assistant",
				"usage",
			].includes(r.type)
				? r.type
				: "other";
			let time = Date.parse(r.timestamp),
				id: unknown,
				tokens: Metrics | null = null;
			if (provider === "Claude Code") {
				if (!["assistant", "user"].includes(r.type)) return;
				session = r.sessionId;
				const m = r.message;
				model = m?.model;
				if (r.type === "user") {
					if (
						r.isMeta ||
						r.isSidechain ||
						!(
							typeof m?.content === "string" ||
							(Array.isArray(m?.content) &&
								m.content.some((x: { type: string }) => x.type === "text"))
						)
					)
						return;
					id = r.uuid;
				} else {
					stage = "claudeUsage";
					const u = m.usage;
					id = m.id || r.requestId;
					tokens = {
						input: add(
							u.input_tokens,
							u.cache_read_input_tokens,
							u.cache_creation_input_tokens,
						),
						output: num(u.output_tokens),
						cached: num(u.cache_read_input_tokens),
						reasoning: null,
					};
				}
			} else if (provider === "Antigravity") {
				if (r.type !== "usage") return;
				stage = "cacheVersion";
				if (r.v !== 2 || typeof r.timestamp !== "number") throw Error();
				stage = "cacheUsage";
				time = r.timestamp;
				session = r.sessionId;
				model = r.modelId;
				id = r.responseId || r.messageId;
				tokens = {
					input: add(r.input, r.cacheRead, r.cacheWrite),
					output: add(r.output, r.reasoning),
					cached: num(r.cacheRead),
					reasoning: num(r.reasoning),
				};
			} else {
				if (r.type === "session_meta") {
					stage = "metadata";
					if (
						[
							"vscode",
							"cli",
							"exec",
							"appServer",
							"app-server",
							"desktop",
						].includes(p.source)
					)
						hints.add(p.source);
					if (
						[
							"codex_cli_rs",
							"codex_vscode",
							"codex_app_server",
							"codex_desktop",
							"Codex Desktop",
							"Codex App",
							"codex-tui",
							"Codex",
						].includes(p.originator)
					)
						hints.add(p.originator);
					client =
						p.source === "cli"
							? "CLI"
							: p.originator === "Codex Desktop" ||
									p.originator === "codex_desktop" ||
									p.originator === "Codex App"
								? "Desktop"
								: "Unclassified";
					if (p.source?.subagent) subagents++;
					if (p.forked_from_id) forks++;
					fork = !!(
						p.forked_from_id ||
						p.source?.subagent?.thread_spawn?.parent_thread_id
					);
					if (fork) {
						stage = "inheritedHistory";
						throw Error();
					}
					if (session !== p.id) {
						previous = undefined;
						model = undefined;
						counters.clear();
					}
					session = p.id;
					return;
				}
				if (fork) return;
				if (r.type === "turn_context") {
					model = p.model;
					if (typeof model === "string")
						hints.add(
							safeModel(model) === "Unknown"
								? "unlisted model"
								: "recognized model",
						);
					else hints.add("model absent");
					if (
						/^gpt-[0-9]{1,2}(\.[0-9]{1,2})?(-mini|-codex|-nano|-pro)?$/.test(
							p.model,
						)
					)
						hints.add(p.model);
					return;
				}
				if (r.type !== "event_msg") return;
				if (p.type === "user_message") {
					id = p.id || hash([session, time, "prompt"]);
				} else {
					if (p.type !== "token_count") return;
					// A null info field may accompany a non-usage status update.
					if (!p.info) return;
					if (!p.info.total_token_usage && !p.info.last_token_usage) {
						stage = "missingUsage";
						throw Error();
					}
					const cumulative = p.info.total_token_usage;
					const u = cumulative ?? p.info.last_token_usage;
					// Advance the baseline even for undated rows. The common timestamp guard below rejects the event.
					stage = "counter";
					const current = metrics.parse({
						input: num(u.input_tokens),
						output: num(u.output_tokens),
						cached: num(u.cached_input_tokens ?? u.cache_read_input_tokens),
						reasoning: num(u.reasoning_output_tokens),
					});
					if (!session) {
						stage = "missingSession";
						throw Error();
					}
					if (cumulative) {
						cumulativeRows++;
						last.set(hash(session), current);
						id = hash([session, current]);
						if (counters.has(String(id))) {
							duplicates++;
							return;
						}
						function diff(k: keyof Metrics) {
							const a = current[k],
								b = previous ? previous[k] : 0;
							return a === null || b === null ? null : a - b;
						}
						stage =
							(diff("input") ?? 0) < 0 || (diff("output") ?? 0) < 0
								? "counterRollback"
								: (diff("cached") ?? 0) < 0 || (diff("reasoning") ?? 0) < 0
									? "subsetRollback"
									: "subsetDelta";
						tokens = metrics.parse({
							input: diff("input"),
							output: diff("output"),
							cached: diff("cached"),
							reasoning: diff("reasoning"),
						});
						previous = current;
						counters.add(String(id));
					} else {
						id = hash([session, time, current]);
						tokens = current;
						if (!counters.has(String(id))) {
							const advance = (k: keyof Metrics) =>
								previous ? add(previous[k], current[k]) : current[k];
							previous = {
								input: advance("input"),
								output: advance("output"),
								cached: advance("cached"),
								reasoning: advance("reasoning"),
							};
							counters.add(String(id));
						} else {
							duplicates++;
							return;
						}
					}
				}
			}
			stage =
				!Number.isFinite(time) || time < 946684800000 || time > 4102444800000
					? "timestamp"
					: "identity";
			if (
				!id ||
				typeof id !== "string" ||
				!session ||
				typeof session !== "string" ||
				!Number.isFinite(time) ||
				time < 946684800000 ||
				time > 4102444800000
			)
				throw Error();
			stage = "metricBounds";
			events.push({
				provider:
					provider === "Codex" && client === "Desktop"
						? "Codex Desktop"
						: provider === "Codex" && client === "CLI"
							? "Codex CLI"
							: provider,
				time,
				session: hash(session),
				key: hash([tokens ? "usage" : "prompt", id]),
				model: safeModel(model),
				tokens: tokens && metrics.parse(tokens),
			});
		} catch {
			invalid++;
			issues[stage] = (issues[stage] ?? 0) + 1;
		}
	}
	return {
		line,
		audit: () => ({
			issues,
			hints,
			client,
			duplicates,
			subagents,
			forks,
			cumulativeRows,
			last,
		}),
		result: () => ({ events, invalid }),
	};
}
