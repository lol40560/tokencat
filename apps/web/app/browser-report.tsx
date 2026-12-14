import {
	ago,
	dateIn,
	sites,
	measured,
	type BrowserSnapshot,
} from "../../../packages/shared/browser";
import { PixelChart } from "../../../packages/ui";
import { GameList, GameListRow, GameSection, GameTooltip } from "./game-ui";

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
	compact = false,
}: {
	data: BrowserSnapshot;
	period: string;
	compact?: boolean;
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

	if (compact) {
		return (
			<GameSection
				title="The Dependency"
				meta={`Browser · ${first} to ${end}`}
				action={
					<span className="game-badge" data-tone="muted">
						Separate from agent tokens
					</span>
				}
			>
				<GameList>
					<GameListRow
						label="New prompts"
						value={fmt(measured(rows.map((d) => d.prompts)))}
					/>
					<GameListRow
						label="Est. visible tokens"
						value={fmt(measured(rows.map((d) => d.visibleTokens)))}
					/>
					<GameListRow
						label="Est. active seconds"
						value={fmt(measured(rows.map((d) => d.activeSeconds)))}
					/>
				</GameList>
			</GameSection>
		);
	}

	return (
		<GameSection
			title="The Dependency"
			meta={`${first} to ${end} · ${data.timezone} · imported locally`}
		>
			<div className="columns" style={{ gap: 16 }}>
				<GameList>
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
						<GameListRow
							key={k}
							label={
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
							value={fmt(measured(rows.map((d) => d[k])))}
						/>
					))}
				</GameList>
				<div className="game-section">
					<h3
						style={{
							margin: 0,
							font: "700 16px/1.2 var(--pixel)",
						}}
					>
						New browser prompts
					</h3>
					<PixelChart points={points} />
					<GameTooltip
						text={points.map((p) => `${p.label} · ${fmt(p.value)}`).join(" / ")}
					>
						Read daily values
					</GameTooltip>
					<GameList>
						{sites.map((site) => (
							<GameListRow
								key={site}
								label={site}
								value={fmt(
									measured(
										rows
											.filter((d) => d.provider === site)
											.map((d) => d.prompts),
									),
								)}
							/>
						))}
					</GameList>
				</div>
			</div>
			<p className="game-prose">
				Observed models ·{" "}
				{[...new Set(rows.flatMap((d) => d.models))].join(", ") ||
					"unavailable"}
				. Counts include observed events only. — means unknown. Visible text
				estimates are separate from recorded agent tokens. Water coverage 0%.
			</p>
		</GameSection>
	);
}
