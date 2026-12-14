import { createHash } from "node:crypto";
import { z } from "zod";
import { admin, config, noCache, readBody } from "../gateway";
import { normalized, upload } from "../../cloud";
import { algorithm, bytes } from "../../../../../packages/shared/transport";
const pub = z.string().length(88);
function headers(req: Request) {
	const origin = req.headers.get("origin") ?? "";
	return {
		...noCache,
		...(/^chrome-extension:\/\/[a-p]{32}$/.test(origin)
			? {
					"Access-Control-Allow-Origin": origin,
					"Access-Control-Allow-Methods": "POST",
					"Access-Control-Allow-Headers": "content-type",
					Vary: "Origin",
				}
			: {}),
	};
}
export function OPTIONS(req: Request) {
	return new Response(null, { status: 204, headers: headers(req) });
}
export async function POST(req: Request) {
	const send = (status: number, v: unknown = {}) =>
		Response.json(v, { status, headers: headers(req) });
	if (!config()) return send(503);
	if (
		!req.headers.get("content-type")?.startsWith("application/json") ||
		Number(req.headers.get("content-length")) > 2000000
	)
		return send(413);
	try {
		const raw = await readBody(req, 2000000);
		if (raw === null) return send(413);
		const body = JSON.parse(raw);
		const db = admin();
		const key = await crypto.subtle.importKey(
			"raw",
			Buffer.from(pub.parse(body.pub), "base64"),
			algorithm,
			false,
			["verify"],
		);
		if ("code" in body) {
			const pair = z
				.strictObject({
					code: z.uuid(),
					kind: z.enum(["agent", "browser"]),
					pub,
				})
				.parse(body);
			const r = await db.rpc("hall_pair", {
				actor: null,
				kind_name: pair.kind,
				digest: createHash("sha256").update(pair.code).digest("hex"),
				key_value: pair.pub,
			});
			return r.error ? send(401) : send(200, r.data);
		}
		const { signature, message } = z
			.strictObject({
				signature: z.string().length(88),
				message: z.string(),
				pub,
			})
			.parse(body);
		if (
			!(await crypto.subtle.verify(
				{ name: "ECDSA", hash: "SHA-256" },
				key,
				Buffer.from(signature, "base64"),
				bytes(message),
			))
		)
			return send(401);
		const packet = upload
			.extend({
				version: z.literal(2),
				lineage: z
					.array(z.string().regex(/^[0-9a-f]{64}$/))
					.max(500)
					.optional(),
			})
			.parse(JSON.parse(message));
		if (!!packet.agent === !!packet.browser) return send(400);
		const { lineage, ...data } = packet;
		const payload = normalized({ ...data, version: 1 });
		if (packet.agent) {
			if (lineage?.length !== payload.rows.length) return send(400);
			payload.rows.forEach((row, i) => {
				Object.assign(row, { lineage: lineage[i] });
			});
		} else if (lineage) return send(400);
		const result = await db.rpc("hall_push", {
			key_value: body.pub,
			kind_name: packet.agent ? "agent" : "browser",
			payload,
		});
		return result.error
			? send(
					result.error.message === "device_denied"
						? 401
						: result.error.message === "rate_limited"
							? 429
							: 409,
				)
			: send(200, result.data);
	} catch {
		return send(400);
	}
}
