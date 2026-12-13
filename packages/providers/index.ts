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
	const counters = new Set<string>();
	function line(raw: string) {
		try {
			const r = JSON.parse(raw),
				p = r.payload;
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
				if (r.v !== 2 || typeof r.timestamp !== "number") throw Error();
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
					fork = !!(
						p.forked_from_id ||
						p.source?.subagent?.thread_spawn?.parent_thread_id
					);
					if (fork) throw Error();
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
					return;
				}
				if (r.type !== "event_msg") return;
				if (p.type === "user_message") {
					id = p.id || hash([session, time, "prompt"]);
				} else {
					if (p.type !== "token_count" || !p.info) return;
					const cumulative = p.info.total_token_usage;
					const u = cumulative ?? p.info.last_token_usage;
					const current = metrics.parse({
						input: num(u.input_tokens),
						output: num(u.output_tokens),
						cached: num(u.cached_input_tokens ?? u.cache_read_input_tokens),
						reasoning: num(u.reasoning_output_tokens),
					});
					if (!session) throw Error();
					if (cumulative) {
						id = hash([session, current.input, current.output, u.total_tokens]);
						if (counters.has(String(id))) return;
						function diff(k: keyof Metrics) {
							const a = current[k],
								b = previous ? previous[k] : 0;
							return a === null || b === null ? null : a - b;
						}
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
						} else return;
					}
				}
			}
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
			events.push({
				provider,
				time,
				session: hash(session),
				key: hash([tokens ? "usage" : "prompt", id]),
				model: safeModel(model),
				tokens: tokens && metrics.parse(tokens),
			});
		} catch {
			invalid++;
		}
	}
	return { line, result: () => ({ events, invalid }) };
}
