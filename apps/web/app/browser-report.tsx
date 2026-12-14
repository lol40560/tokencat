import {
	ago,
	dateIn,
	sites,
	measured,
	type BrowserSnapshot,
} from "../../../packages/shared/browser";
import { PixelPanel, PixelChart, PixelTooltip } from "../../../packages/ui";
const fmt = (value: number | null) =>
	value === null ? "—" : value.toLocaleString("en-US");
export function trimBrowser(data: BrowserSnapshot, limit: string) {
	if (!Number(limit)) return data;
	const start = ago(dateIn(new Date(), data.timezone), Number(limit) - 1);
	return { ...data, days: data.days.filter((d) => d.date >= start) };
}
export function BrowserReport({
	data,
	period,
}: {
	data: BrowserSnapshot;
	period: string;
}) {
	const length = period === "Today" ? 1 : period === "30 days" ? 30 : 7;
	const today = dateIn(new Date(), data.timezone);
	const end =
		length === 1
			? today
			: (data.days
					.map((d) => d.date)
					.sort()
					.at(-1) ?? today);
	const first = ago(end, length - 1);
	const rows = data.days.filter((d) => d.date >= first && d.date <= end);
	const points = Array.from({ length }, (_, i) => {
		const label = ago(end, length - i - 1);
		return {
			label,
			value: measured(
				rows.filter((r) => r.date === label).map((r) => r.prompts),
			),
		};
	});
	return (
		<PixelPanel title="The Dependency">
			<p>
				Browser activity · {first} to {end} · {data.timezone} · imported locally
			</p>
			<div className="columns">
				<div>
					{(
						[
							"prompts",
							"edits",
							"regenerations",
							"starts",
							"completions",
							"visibleTokens",
							"activeSeconds",
						] as const
					).map((k, i) => (
						<div className="pair" key={k}>
							<span>
								{
									[
										"New prompts",
										"Edited submissions",
										"Regenerations",
										"Responses started",
										"Responses completed",
										"Est. visible tokens",
										"Est. active seconds",
									][i]
								}
							</span>
							<b>{fmt(measured(rows.map((d) => d[k])))}</b>
						</div>
					))}
				</div>
				<div>
					<h3>New browser prompts</h3>
					<PixelChart points={points} />
					<PixelTooltip
						text={points.map((p) => `${p.label} · ${fmt(p.value)}`).join(" / ")}
					>
						Read daily values
					</PixelTooltip>
					{sites.map((site) => (
						<div className="pair" key={site}>
							<span>{site}</span>
							<b>
								{fmt(
									measured(
										rows
											.filter((d) => d.provider === site)
											.map((d) => d.prompts),
									),
								)}
							</b>
						</div>
					))}
				</div>
			</div>
			<p>
				Observed models ·{" "}
				{[...new Set(rows.flatMap((d) => d.models))].join(", ") ||
					"unavailable"}
				. Counts include observed events only. — means unknown. Visible text
				estimates are separate from recorded agent tokens. Water coverage 0%.
			</p>
		</PixelPanel>
	);
}
