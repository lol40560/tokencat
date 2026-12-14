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
	return <Game route={route} player={path[1]} />;
}
