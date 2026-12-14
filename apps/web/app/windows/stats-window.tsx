"use client";

import type { Snapshot } from "../../../../packages/shared";
import { providers } from "../../../../packages/shared";
import type { BrowserSnapshot } from "../../../../packages/shared/browser";
import { price, sum, total } from "../../../../packages/core";
import { impact } from "../../../../packages/environment-engine";
import {
	PixelAvatar,
	PixelChart,
	PixelHeatmap,
	PixelProgressBar,
} from "../../../../packages/ui";
import { BrowserReport } from "../browser-report";
import { Wrapped } from "../reports";
import {
	GameButton,
	GameList,
	GameListRow,
	GameSection,
	GameTabs,
	GameTooltip,
} from "../game-ui";

const fmt = (n: number | null) =>
	n === null ? "—" : n.toLocaleString("en-US");

export type StatsTab = "Overview" | "Activity" | "Models" | "Wrapped";

export function StatsWindow({
	tab,
	onTabChange,
	data,
	browser,
	demo,
	period,
	onPeriodChange,
	today,
	anchor,
	points,
	rows,
	n,
	onOpenWater,
	onOpenDataSettings,
	onOpenConnect,
}: {
	tab: StatsTab;
	onTabChange: (next: StatsTab) => void;
	data: Snapshot | null;
	browser: BrowserSnapshot | null;
	demo: boolean;
	period: string;
	onPeriodChange: (next: string) => void;
	today: string;
	anchor: string;
	points: { label: string; value: number | null }[];
	rows: Snapshot["days"];
	n: number;
	onOpenWater: () => void;
	onOpenDataSettings: () => void;
	onOpenConnect: () => void;
}) {
	const days = data?.days ?? [];
	const tokens = (list: typeof rows) =>
		sum(list.flatMap((d) => d.models.map((m) => total(m.tokens))));
	const models = rows.flatMap((d) => d.models);
	const prices = models
		.map((m) => price(m.model, m.tokens))
		.filter((x) => x !== null);
	const value = sum(prices);
	const totalAgentTokens = tokens(rows);
	const todayTokens = tokens(days.filter((d) => d.date === today));
	const totalPrompts = sum(rows.map((d) => d.prompts));
	const peak12w = points.reduce<number | null>(
		(max, p) => (p.value === null ? max : Math.max(max ?? 0, p.value)),
		null,
	);

	return (
		<div className="game-section">
			<GameTabs
				label="Damage Report sections"
				items={["Overview", "Activity", "Models", "Wrapped"]}
				value={tab}
				onChange={(next) => onTabChange(next as StatsTab)}
			/>

			{data?.incomplete && (
				<div className="game-notice" data-tone="gold">
					Incomplete snapshot · Some records were unavailable or rejected.
				</div>
			)}

			{tab === "Wrapped" ? (
				<Wrapped a={data} b={browser} demo={demo} />
			) : !days.length && !browser?.days.length ? (
				<GameSection
					title="No save data"
					icon={<PixelAvatar id="mascot_icon" size={24} />}
				>
					<p className="game-prose">
						Import a TokenCat JSON snapshot in Settings &gt; Data to see your
						usage. Missing records do not indicate inactivity.
					</p>
					<div className="row" style={{ gap: 10 }}>
						<GameButton variant="primary" onClick={onOpenDataSettings}>
							Open Data Management
						</GameButton>
						<a className="game-btn" href="/dashboard?demo">
							Try demo
						</a>
						<GameButton variant="ghost" onClick={onOpenConnect}>
							Collector guide
						</GameButton>
					</div>
				</GameSection>
			) : tab === "Overview" ? (
				<>
					<div
						className="row"
						style={{ justifyContent: "space-between", gap: 10 }}
					>
						<div className="row" style={{ gap: 6 }}>
							{["Today", "7 days", "30 days"].map((p) => (
								<GameButton
									key={p}
									size="sm"
									variant={period === p ? "gold" : "default"}
									aria-pressed={period === p}
									onClick={() => onPeriodChange(p)}
								>
									{p}
								</GameButton>
							))}
						</div>
						<span className="game-section-meta">
							{days.length
								? `Through ${anchor} · ${data?.timezone}`
								: "Browser activity"}
						</span>
					</div>

					{days.length > 0 && (
						<>
							<div className="metrics">
								{[
									["Today · tokens", fmt(todayTokens), false],
									["Agent tokens", fmt(totalAgentTokens), true],
									["Agent prompts", fmt(totalPrompts), false],
									[
										"API estimate",
										value === null ? "—" : `$${value.toFixed(4)}`,
										false,
									],
								].map(([k, v, primary]) => (
									<div
										key={String(k)}
										className={primary ? "metric-primary" : undefined}
									>
										{k}
										<strong>{v}</strong>
									</div>
								))}
							</div>

							<GameSection
								title="Daily tokens"
								meta={`Last ${n} ${n === 1 ? "day" : "days"} · ${fmt(sum(rows.map((d) => d.sessions)))} session-days`}
							>
								<PixelChart points={points.slice(-n)} />
								<GameTooltip
									text={points
										.slice(-n)
										.map((p) => `${p.label} · ${fmt(p.value)}`)
										.join(" / ")}
								>
									Read daily values
								</GameTooltip>
							</GameSection>
						</>
					)}

					{browser && <BrowserReport data={browser} period={period} compact />}

					<GameSection
						title="Footprint coverage"
						icon={<PixelAvatar id="item-water-drop" size={22} />}
						action={
							<GameButton size="sm" onClick={onOpenWater}>
								Water report
							</GameButton>
						}
					>
						<PixelProgressBar value={impact("agent").coverage} />
						<p className="game-prose">
							{demo
								? "Synthetic groups only"
								: "Imported groups only · coverage may be incomplete"}{" "}
							· — unavailable ·{" "}
							{browser
								? "Browser activity reported separately"
								: "No browser import"}{" "}
							· USD estimate covers {prices.length}/{models.length} model rows,
							not spending · No water-per-token conversion.
						</p>
					</GameSection>
				</>
			) : tab === "Activity" ? (
				<>
					{days.length > 0 && (
						<GameSection
							title="12-week activity"
							meta={`Peak ${fmt(peak12w)} tokens`}
						>
							<div style={{ overflowX: "auto", paddingBottom: 4 }}>
								<PixelHeatmap points={points} />
							</div>
							<GameTooltip
								text={points
									.map((p) => `${p.label} · ${fmt(p.value)}`)
									.join(" / ")}
							>
								Read 12-week values
							</GameTooltip>
							<p className="game-prose">
								Blank = unknown · peak {fmt(peak12w)} tokens in 12 weeks.
							</p>
						</GameSection>
					)}
					{browser ? (
						<BrowserReport data={browser} period={period} />
					) : (
						<div className="game-notice">
							No browser snapshot imported. Browser prompts and visible token
							estimates remain separate from agent logs.
						</div>
					)}
				</>
			) : (
				<>
					<GameSection
						title="Provider log"
						icon={<PixelAvatar id="item-gpu" size={22} />}
						meta={`${period} · local records`}
					>
						<GameList>
							{providers.map((p) => {
								const list = rows.filter((d) => d.provider === p);
								return (
									<GameListRow
										key={p}
										label={p === "Codex" ? "Codex · unspecified" : p}
										value={
											list.length ? `${fmt(tokens(list))} tokens` : "No records"
										}
									/>
								);
							})}
						</GameList>
					</GameSection>

					<GameSection title="Model log" meta={`${models.length} model rows`}>
						{models.length ? (
							<GameList>
								{[...new Set(models.map((m) => m.model))].map((m) => (
									<GameListRow
										key={m}
										label={m}
										value={fmt(
											sum(
												models
													.filter((x) => x.model === m)
													.map((x) => total(x.tokens)),
											),
										)}
									/>
								))}
							</GameList>
						) : (
							<p className="game-prose">No models recorded in this period.</p>
						)}

						<GameList>
							{(["input", "output", "cached", "reasoning"] as const).map(
								(k) => (
									<GameListRow
										key={k}
										label={k}
										value={fmt(sum(models.map((x) => x.tokens[k])))}
									/>
								),
							)}
						</GameList>

						<p className="game-prose">
							Claude Code and Codex CLI · synthetic tests only. Codex Desktop ·
							partial local validation. Antigravity · experimental v2 cache.
							Browser adapters · experimental JSON imports.
						</p>
					</GameSection>
				</>
			)}
		</div>
	);
}
