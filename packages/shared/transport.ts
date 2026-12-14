import { snapshot, type Snapshot } from "./index";
import { browserSnapshot, type BrowserSnapshot } from "./browser";
export type Data = Snapshot | BrowserSnapshot;
export type Connection = {
	origin: string;
	device: string;
	pub: string;
	revision: number;
	sent: Record<string, string>;
	pending?: { batch: string; data: Data; lineage?: string[] };
	status: string;
};
export const algorithm = { name: "ECDSA", namedCurve: "P-256" };
export const encode = (buffer: ArrayBuffer) =>
	btoa(String.fromCharCode(...new Uint8Array(buffer)));
export const bytes = (s: string) => new TextEncoder().encode(s);
export function endpoint(value: string) {
	const url = new URL(value);
	if (
		(url.protocol !== "https:" && url.origin !== "http://127.0.0.1:3377") ||
		url.origin !== value
	)
		throw Error("Invalid HQ origin");
	return `${url.origin}/api/device`;
}
async function post(origin: string, body: unknown) {
	return fetch(endpoint(origin), {
		method: "POST",
		redirect: "error",
		credentials: "omit",
		cache: "no-store",
		signal: AbortSignal.timeout(8000),
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
}
export async function pair(
	origin: string,
	kind: "agent" | "browser",
	code: string,
	keys: CryptoKeyPair,
): Promise<Connection> {
	const pub = encode(await crypto.subtle.exportKey("raw", keys.publicKey));
	const response = await post(origin, { kind, code, pub });
	if (!response.ok) throw Error("Pairing failed");
	const { device } = await response.json();
	return { origin, device, pub, revision: 0, sent: {}, status: "Connected" };
}
const parse = (d: Data) =>
	"kind" in d ? browserSnapshot.parse(d) : snapshot.parse(d);
const id = (row: Data["days"][number]) => row.date + row.provider;
async function digest(data: Data, row: Data["days"][number], lineage?: string) {
	const value = JSON.stringify([
		row,
		"incomplete" in data && !!data.incomplete,
		lineage,
	]);
	return encode(await crypto.subtle.digest("SHA-256", bytes(value)));
}
// The exact unacknowledged batch is saved before the request, including its UUID.
export async function flush(
	c: Connection,
	key: CryptoKey,
	raw: Data,
	save: () => Promise<void>,
	sources?: Record<string, string>,
) {
	const data = parse(raw);
	if (data.timezone !== "UTC" || c.status === "Revoked") return;
	const retryOnly = !sources && !!c.pending && !("kind" in data);
	if (!("kind" in data) && !sources && !retryOnly)
		throw Error("Missing lineage");
	const hashes = new Map<string, string>();
	for (const d of data.days)
		hashes.set(id(d), await digest(data, d, sources?.[id(d)]));
	for (let i = 0; i < 6; i++) {
		if (!c.pending) {
			const days = data.days
				.filter((d) => c.sent[id(d)] !== hashes.get(id(d)))
				.slice(0, 500);
			if (!days.length) return;
			c.pending = {
				batch: crypto.randomUUID(),
				lineage: sources ? days.map((d) => sources[id(d)]) : undefined,
				data: parse({ ...data, days } as Data),
			};
			c.status = "Queued";
			await save();
		}
		const pending = parse(c.pending.data),
			kind = "kind" in pending ? "browser" : "agent";
		const message = JSON.stringify({
			version: 2,
			device: c.device,
			revision: c.revision + 1,
			batch: c.pending.batch,
			[kind]: pending,
			lineage: c.pending.lineage,
		});
		const signature = encode(
			await crypto.subtle.sign(
				{ name: "ECDSA", hash: "SHA-256" },
				key,
				bytes(message),
			),
		);
		try {
			const r = await post(c.origin, { pub: c.pub, message, signature });
			if (!r.ok) {
				if (r.status === 401) {
					delete c.pending;
					c.sent = {};
				}
				c.status =
					r.status === 401
						? "Revoked"
						: r.status === 409
							? "Revision conflict"
							: "Queued";
				await save();
				return;
			}
			const { revision } = await r.json();
			if (revision !== c.revision + 1) throw Error();
			for (const [i, row] of pending.days.entries())
				c.sent[id(row)] = await digest(pending, row, c.pending.lineage?.[i]);
			c.revision = revision;
			delete c.pending;
			c.status = "Synced";
			await save();
			if (retryOnly) return;
		} catch {
			c.status = "Queued";
			await save();
			return;
		}
	}
}
