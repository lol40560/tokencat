import { notFound } from "next/navigation";
import Game from "../game";
import { titles } from "../routes";
export default async function Page({
	params,
}: {
	params: Promise<{ path?: string[] }>;
}) {
	const { path = [] } = await params;
	const route =
		path.length === 2 && path[0] === "u" ? "public" : path.join("/");
	if (!Object.hasOwn(titles, route)) notFound();
	let report: number[] | undefined;
	if (
		route === "development" &&
		process.env.TOKENCAT_FOUNDER_APPROVAL === "approved-project-only"
	) {
		const raw = process.env.TOKENCAT_DEVELOPMENT_TOTALS ?? "";
		if (/^\d{1,14},\d{1,14}$/.test(raw)) report = raw.split(",").map(Number);
	}
	return <Game reportData={report} route={route} player={path[1]} />;
}
