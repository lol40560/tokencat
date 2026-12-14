import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { settings, handle, board, normalized } from "../../cloud";
import { admin, config, noCache, readBody } from "../gateway";
const json = (body: unknown, status = 200) =>
	Response.json(body, { status, headers: noCache });
export function GET() {
	return json(config());
}
export async function POST(request: Request) {
	if (!config()) return json({ error: "Local mode" }, 503);
	if (!request.headers.get("content-type")?.startsWith("application/json"))
		return json({}, 415);
	if (Number(request.headers.get("content-length")) > 4000000)
		return json({}, 413);
	try {
		const raw = await readBody(request, 4000000);
		if (raw === null) return json({}, 413);
		const { op, data } = z
			.strictObject({ op: z.string(), data: z.unknown() })
			.parse(JSON.parse(raw));
		const db = admin();
		const token = request.headers
			.get("authorization")
			?.match(/^Bearer (.+)$/)?.[1];
		const actor = token ? (await db.auth.getUser(token)).data.user?.id : null;
		if (!actor && (token || !["sheet", "board"].includes(op)))
			return json({ error: "Sign in again" }, 401);
		if (op === "pair" && actor) {
			const code = randomUUID();
			const r = await db.rpc("hall_pair", {
				actor,
				kind_name: z.enum(["browser", "agent"]).parse(data),
				digest: createHash("sha256").update(code).digest("hex"),
				key_value: null,
			});
			return r.error
				? json({ error: "Check consent and device limit." }, 409)
				: json({ code });
		}
		if (op === "delete" && actor) {
			z.literal("DELETE").parse(data);
			const { error } = await db.auth.admin.deleteUser(actor);
			return error
				? json({ error: "Deletion failed" }, 409)
				: json({ deleted: true });
		}
		const result =
			op === "board"
				? await db.rpc("hall_board", { actor, ...board.parse(data) })
				: op === "sheet"
					? await db.rpc("hall_sheet", {
							actor,
							player: handle.parse(data),
							for_card: false,
						})
					: await db.rpc("hall_write", {
							actor,
							op,
							payload:
								op === "sync"
									? normalized(data)
									: op === "settings"
										? settings.parse(data)
										: op === "revoke"
											? z.strictObject({ device: z.uuid() }).parse(data)
											: [
														"block",
														"unblock",
														"spam",
														"inflation",
														"abuse",
													].includes(op)
												? { handle: handle.parse(data) }
												: [
															"account",
															"register",
															"consent",
															"withdraw",
															"hide",
														].includes(op)
													? z.strictObject({}).parse(data)
													: z.never().parse(data),
						});
		if (result.error) {
			const reason = result.error.message;
			if (reason === "rate_limited")
				return json({ error: "Rate limit. Retry in one minute." }, 429);
			return json(
				{
					error:
						result.error.code === "23505"
							? "Username or batch already used."
							: reason === "revision_conflict"
								? "Revision conflict. Discard queued batch and refresh."
								: reason === "device_denied"
									? "Check device and sync consent."
									: "Request rejected by database.",
				},
				409,
			);
		}
		return json(result.data);
	} catch {
		return json({ error: "Invalid request. Check fields and limits." }, 400);
	}
}
