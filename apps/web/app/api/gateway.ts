import { createClient } from "@supabase/supabase-js";
export function config() {
	const url = process.env.SUPABASE_URL,
		key = process.env.SUPABASE_PUBLISHABLE_KEY;
	if (
		!url ||
		!key ||
		!process.env.SUPABASE_SERVICE_ROLE_KEY ||
		key === process.env.SUPABASE_SERVICE_ROLE_KEY
	)
		return null;
	// Never echo a secret or service JWT, including in a misconfigured environment.
	if (!key.startsWith("sb_publishable_")) {
		try {
			if (
				JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString())
					.role !== "anon"
			)
				return null;
		} catch {
			return null;
		}
	}
	if (
		!url.startsWith("https://") &&
		!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url)
	)
		return null;
	return { url, key, site: process.env.TOKENCAT_SITE_URL || "" };
}
export function admin() {
	const c = config();
	if (!c) throw Error("Cloud disabled");
	return createClient(c.url, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
		},
	});
}
export const noCache = {
	"Cache-Control": "private, no-store, max-age=0",
	"X-Content-Type-Options": "nosniff",
};

// Enforce the byte limit even for chunked requests or a missing Content-Length.
export async function readBody(request: Request, max: number) {
	const reader = request.body?.getReader();
	if (!reader) return "";
	const decoder = new TextDecoder("utf-8", { fatal: true });
	let length = 0,
		raw = "";
	while (true) {
		const { done, value } = await reader.read();
		if (done) return raw + decoder.decode();
		length += value.byteLength;
		if (length > max) {
			await reader.cancel();
			return null;
		}
		raw += decoder.decode(value, { stream: true });
	}
}
