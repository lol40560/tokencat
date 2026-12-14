import { readFileSync } from "node:fs";
import { join } from "node:path";
import { asset } from "../../../../../../packages/ui/assets";
import { type Sheet, handle, score, categories } from "../../../cloud";
import { admin, config, noCache } from "../../gateway";
export const dynamic = "force-dynamic";
const missing = () => new Response(null, { status: 404, headers: noCache });
export async function GET(
	_req: Request,
	ctx: { params: Promise<{ username: string }> },
) {
	const player = (await ctx.params).username.replace(/\.svg$/, "");
	if (!config() || !handle.safeParse(player).success) return missing();
	const { data, error } = await admin().rpc("hall_sheet", {
		actor: null,
		player,
		for_card: true,
	});
	const s = data as Sheet;
	const portrait = asset("mascot_portrait");
	if (error || !s || !portrait) return missing();
	const png = readFileSync(
		join(process.cwd(), "public", portrait.src),
	).toString("base64");
	const escapeXml = (value: string) =>
		value
			.replaceAll("&", "&amp;")
			.replaceAll("<", "&lt;")
			.replaceAll(">", "&gt;")
			.replaceAll('"', "&quot;")
			.replaceAll("'", "&apos;");
	const lines = s.metrics
		.slice(0, 3)
		.map(
			(r) =>
				`${categories[r.metric][0]}   ${score(r.metric, r.score)}${r.metric === "focus" ? " s" : r.metric === "cost" ? " est." : ""}`,
		);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240" viewBox="0 0 640 240"><rect x="4" y="4" width="632" height="232" fill="#edebd6" stroke="#30372b" stroke-width="8"/><rect x="16" y="16" width="152" height="208" fill="#bbcb9d"/><image x="28" y="52" width="128" height="128" style="image-rendering:pixelated" href="data:image/png;base64,${png}"/><g font-family="monospace" fill="#30372b" font-size="16"><text x="188" y="46" font-weight="bold" font-size="23">@${escapeXml(s.handle)}</text><text x="188" y="76">${escapeXml(s.title)} / ${escapeXml(s.faction)}</text>${lines.map((line, i) => `<text x="188" y="${113 + i * 27}" font-size="${Math.min(16, Math.floor(685 / line.length))}">${escapeXml(line)}</text>`).join("")}<text x="188" y="211" font-size="14">TOKENCAT / Self-reported · UTC · estimates</text></g></svg>`;
	return new Response(svg, {
		headers: {
			...noCache,
			"Content-Type": "image/svg+xml",
			"Content-Security-Policy":
				"default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
		},
	});
}
