// Only decode allowlisted metadata. Skip free text and whole unrelated subtrees
// without constructing messages, instructions, tool calls or response objects.
const allowed = new Set(
	"type timestamp payload source subagent thread_spawn parent_thread_id originator forked_from_id id info total_token_usage last_token_usage input_tokens output_tokens total_tokens cached_input_tokens cache_read_input_tokens cache_creation_input_tokens reasoning_output_tokens model sessionId message usage requestId uuid isMeta isSidechain content v modelId responseId messageId input output cacheRead cacheWrite reasoning".split(
		" ",
	),
);
export function project(raw: string) {
	let pos = 0;
	function whitespace() {
		while (pos < raw.length && raw.charCodeAt(pos) <= 32) pos++;
	}
	function stringEnd() {
		pos++;
		while (pos < raw.length) {
			const ch = raw[pos++];
			if (ch === '"') return;
			if (ch === "\\") pos++;
		}
		throw Error();
	}
	function skip() {
		let depth = 0;
		while (pos < raw.length) {
			const ch = raw[pos];
			if (depth === 0 && ",}]".includes(ch)) return;
			if (ch === '"') {
				stringEnd();
				continue;
			}
			if (ch === "{" || ch === "[") depth++;
			if (ch === "}" || ch === "]") depth--;
			pos++;
		}
	}
	function parse(depth: number): unknown {
		if (depth > 20) throw Error();
		whitespace();
		if (raw[pos] === "{") {
			const result: Record<string, unknown> = Object.create(null);
			pos++;
			whitespace();
			while (raw[pos] !== "}") {
				if (raw[pos] !== '"') throw Error();
				const start = pos;
				stringEnd();
				const key = raw.slice(start + 1, pos - 1);
				whitespace();
				if (raw[pos++] !== ":") throw Error();
				whitespace();
				if (
					!allowed.has(key) ||
					(["input", "output"].includes(key) && !/[0-9-]/.test(raw[pos]))
				)
					skip();
				else if ((key === "content" || key === "message") && raw[pos] === '"') {
					stringEnd();
					if (key === "content") result.content = "";
				} else result[key] = parse(depth + 1);
				whitespace();
				if (raw[pos] === ",") {
					pos++;
					whitespace();
				} else if (raw[pos] !== "}") throw Error();
			}
			pos++;
			return result;
		}
		if (raw[pos] === "[") {
			pos++;
			whitespace();
			const list: unknown[] = [];
			while (raw[pos] !== "]") {
				list.push(parse(depth + 1));
				whitespace();
				if (raw[pos] === ",") {
					pos++;
					whitespace();
				} else if (raw[pos] !== "]") throw Error();
			}
			pos++;
			return list;
		}
		const start = pos;
		if (raw[pos] === '"') stringEnd();
		else while (pos < raw.length && !",}] \r\n\t".includes(raw[pos])) pos++;
		if (pos - start > 256) return null;
		return JSON.parse(raw.slice(start, pos));
	}
	const result = parse(0);
	whitespace();
	if (pos !== raw.length) throw Error();
	return JSON.stringify(result);
}
