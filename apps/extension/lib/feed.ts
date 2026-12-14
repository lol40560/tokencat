import {
	algorithm,
	pair,
	flush,
	type Connection,
} from "../../../packages/shared/transport";
import type { Ledger } from "./ledger";
type Feed = { key: CryptoKey; connection: Connection };
function db() {
	return new Promise<IDBDatabase>((resolve, reject) => {
		const r = indexedDB.open("tokencat-devices", 1);
		r.onupgradeneeded = () => r.result.createObjectStore("devices");
		r.onsuccess = () => resolve(r.result);
		r.onerror = () => reject(r.error);
	});
}
async function access(value?: Feed | null) {
	const handle = await db();
	try {
		return await new Promise<Feed | undefined>((resolve, reject) => {
			const tx = handle.transaction("devices", "readwrite"),
				store = tx.objectStore("devices");
			const r =
				value === null
					? store.delete("feed")
					: value
						? store.put(value, "feed")
						: store.get("feed");
			tx.oncomplete = () => resolve(value === undefined ? r.result : undefined);
			tx.onabort = () => reject(tx.error);
		});
	} finally {
		handle.close();
	}
}
export async function connect(code: string, origin: string) {
	if (await access()) throw Error("Disconnect first");
	const keys = (await crypto.subtle.generateKey(algorithm, false, [
		"sign",
		"verify",
	])) as CryptoKeyPair;
	const connection = await pair(origin, "browser", code, keys);
	await access({ connection, key: keys.privateKey });
}
export const disconnect = () => access(null);
export async function status() {
	const c = (await access())?.connection;
	return c ? `${c.origin} · ${c.status} · v${c.revision}` : "Local only";
}
let running = false,
	next = 0;
export async function pruneQueue(l: Ledger) {
	const f = await access();
	if (!f) return;
	const c = f.connection,
		retained = new Set(l.utc?.days.map((d) => d.date + d.provider));
	let changed = false;
	for (const k of Object.keys(c.sent))
		if (!retained.has(k)) {
			delete c.sent[k];
			changed = true;
		}
	if (c.pending?.data.days.some((d) => !retained.has(d.date + d.provider))) {
		delete c.pending;
		c.status = "Expired batch · reconnect";
		changed = true;
	}
	if (changed) await access(f);
}
export async function push(l: Ledger, force = false) {
	if (running || l.prefs.paused || !l.utc || (!force && Date.now() < next))
		return;
	next = Date.now() + 60000;
	running = true;
	try {
		const f = await access();
		if (!f) return;
		const active = (p: keyof typeof l.prefs.sites) =>
			l.prefs.sites[p].enabled && !l.prefs.sites[p].paused;
		const c = f.connection;
		if (
			c.pending?.data.days.some(
				(d) => !active(d.provider as keyof typeof l.prefs.sites),
			)
		)
			return;
		const data = {
			...l.utc,
			days: l.utc.days.filter((d) => active(d.provider)),
		};
		if (c.status.startsWith("Expired")) return;
		await flush(c, f.key, data, async () => {
			await access(f);
		});
	} finally {
		running = false;
	}
}
