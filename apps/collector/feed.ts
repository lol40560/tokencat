import { existsSync, lstatSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import {
	algorithm,
	flush,
	pair,
	type Connection,
} from "../../packages/shared/transport";
import type { Snapshot } from "../../packages/shared";
export async function feed(
	root: string,
	cmd: string,
	save: (path: string, data: unknown) => void,
	data?: Snapshot,
	sources?: Record<string, string>,
) {
	const path = join(root, "connection.private.json");
	if (cmd === "disconnect" || cmd === "clear") {
		rmSync(path, { force: true });
		return;
	}
	if (cmd === "pair") {
		if (process.stdin.isTTY || existsSync(path))
			throw Error("Use stdin and disconnect first");
		const keys = (await crypto.subtle.generateKey(algorithm, true, [
			"sign",
			"verify",
		])) as CryptoKeyPair;
		const origin = process.env.TOKENCAT_HQ_ORIGIN || "http://127.0.0.1:3377";
		const c = await pair(origin, "agent", readFileSync(0, "utf8").trim(), keys);
		save(path, {
			c,
			key: await crypto.subtle.exportKey("jwk", keys.privateKey),
		});
		console.log("Paired. Future consented scans will sync UTC daily counts.");
		return;
	}
	if (!existsSync(path)) {
		if (cmd !== "scan") console.log("Local only");
		return;
	}
	const stat = lstatSync(path);
	if (
		!stat.isFile() ||
		(stat.mode & 0o077) !== 0 ||
		stat.uid !== process.getuid?.()
	)
		throw Error("Unsafe connection file");
	const saved = JSON.parse(readFileSync(path, "utf8")) as {
		c: Connection;
		key: JsonWebKey;
	};
	const { c } = saved;
	if (cmd === "scan" || cmd === "retry") {
		const rows = data ?? c.pending?.data;
		if (rows) {
			const key = await crypto.subtle.importKey(
				"jwk",
				saved.key,
				algorithm,
				false,
				["sign"],
			);
			await flush(c, key, rows, async () => save(path, saved), sources);
		}
	}
	console.log(c.status, "revision", c.revision, "pending", !!c.pending);
}
