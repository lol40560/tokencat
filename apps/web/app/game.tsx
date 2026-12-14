"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	day,
	providers,
	snapshot,
	type Snapshot,
} from "../../../packages/shared";
import { price, sum, total } from "../../../packages/core";
import { reference, impact } from "../../../packages/environment-engine";
import { joke, modes, type Topic } from "../../../packages/humor-engine";
import { transition, type reactions } from "../../../packages/pet-engine";
import {
	PixelBadge,
	PixelPanel,
	PixelDialog,
	PixelAvatar,
	PixelChart,
	PixelHeatmap,
	PixelProgressBar,
	PixelTabs,
	PixelToast,
	PixelDropdown,
	PixelTooltip,
} from "../../../packages/ui";
import { resolveState, available, mappings } from "../../../packages/ui/assets";
import { World } from "../../../packages/ui/world";
import {
	browserSnapshot,
	type BrowserSnapshot,
} from "../../../packages/shared/browser";
import { BrowserReport, trimBrowser } from "./browser-report";
import { Pose } from "./poses";
import { Arena, Museum } from "./arena";
import Lab from "./lab";
import { titles } from "./routes";
const nav = ["dashboard", "stats", "environment", "providers", "settings"];
function dateAt(end: string, n: number) {
	return new Date(Date.parse(end) - n * 86400000).toISOString().slice(0, 10);
}
function sample(today: string): Snapshot {
	return {
		version: 1,
		timezone: "UTC",
		days: Array.from({ length: 84 }, (_, i) => ({
			date: dateAt(today, i),
			provider: i % 3 ? "Codex" : "Claude Code",
			sessions: 1 + (i % 3),
			prompts: 4 + (i % 11),
			models: [
				{
					model: i % 3 ? "gpt-5-mini" : "claude-sonnet-4-6",
					tokens: {
						input: 1420 + ((i * 539) % 5200),
						cached: 721,
						output: 1250 + ((i * 317) % 3000),
						reasoning: i % 3 ? 412 : null,
					},
				},
			],
		})),
	};
}
const fmt = (n: number | null) =>
	n === null ? "—" : n.toLocaleString("en-US");
const topics: Record<string, Topic> = {
	"": "landing",
	settings: "settings",
	connect: "privacy",
	environment: "environment",
	stats: "weekly",
	providers: "connection",
	dashboard: "tokens",
	leaderboard: "leaderboard",
	achievements: "achievement",
};
function prune(source: Snapshot, limit: string) {
	if (!Number(limit)) return source;
	const cutoff = dateAt(day(new Date(), source.timezone), Number(limit) - 1);
	return { ...source, days: source.days.filter((d) => d.date >= cutoff) };
}
export default function Game({
	route,
	player,
}: {
	route: string;
	player?: string;
}) {
	const [retention, retain] = useState("0");
	const [water, showWater] = useState(false);
	const [browser, keepBrowser] = useState<BrowserSnapshot | null>(null);
	const [data, save] = useState<Snapshot | null>(null),
		[demo, preview] = useState(false),
		[dark, theme] = useState(false),
		[offline, disconnect] = useState(false),
		[mode, choose] = useState("Wholesome"),
		[level, intensity] = useState(2),
		[message, notify] = useState(""),
		[period, range] = useState("7 days"),
		[event, signal] = useState<keyof typeof reactions | null>(null),
		[line, say] = useState(""),
		[now, clock] = useState<Date | null>(null),
		[sound, mute] = useState(false);
	const input = useRef<HTMLInputElement>(null),
		timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const react = useCallback((e: keyof typeof reactions) => {
		clearTimeout(timer.current);
		signal(e);
		timer.current = setTimeout(() => signal(null), 2400);
	}, []);
	const store = useCallback((key: string, value: string) => {
		try {
			localStorage.setItem(`tc:${key}`, value);
		} catch {
			notify("Storage permission denied. Changes may only last until reload.");
		}
	}, []);
	useEffect(() => {
		function network() {
			disconnect(!navigator.onLine);
		}
		network();
		clock(new Date());
		const tick = setInterval(() => clock(new Date()), 30000);
		window.addEventListener("offline", network);
		window.addEventListener("online", network);
		try {
			const read = (key: string) => localStorage.getItem(`tc:${key}`);
			mute(sessionStorage.getItem("sound") === "yes");
			const limit = read("retention") || "0";
			retain(limit);
			theme(read("theme") === "dark");
			choose(read("mode") || "Wholesome");
			intensity(Number(read("level") ?? 2));
			if (new URLSearchParams(location.search).has("demo")) {
				preview(true);
				save(sample(day(new Date(), "UTC")));
			} else if (read("data")) {
				const local = prune(
					snapshot.parse(JSON.parse(read("data") || "")),
					limit,
				);
				save(local);
				if (Number(limit)) store("data", JSON.stringify(local));
			}
			if (
				!new URLSearchParams(location.search).has("demo") &&
				read("browser")
			) {
				const saved = trimBrowser(
					browserSnapshot.parse(JSON.parse(read("browser") || "")),
					limit,
				);
				keepBrowser(saved);
				if (Number(limit)) store("browser", JSON.stringify(saved));
			}
			if (route === "environment") react("environment");
		} catch {
			notify(
				"Storage unavailable or invalid save. Check permissions or clear local data.",
			);
			react("error");
		}
		return () => {
			clearInterval(tick);
			clearTimeout(timer.current);
			window.removeEventListener("offline", network);
			window.removeEventListener("online", network);
		};
	}, [route, react, store]);
	const ready = !!now;
	const topic = offline
		? "offline"
		: event === "error"
			? "error"
			: route === "dashboard" && !data && !browser?.days.length
				? "empty"
				: (topics[route] ?? "welcome");
	useEffect(() => {
		if (!ready) return;
		try {
			const history = JSON.parse(
				sessionStorage.getItem("cat-lines") || "[]",
			) as { line: string; at: number }[];
			const recent = history.filter((x) => Date.now() - x.at < 90000).slice(-4);
			const text = joke(
				topic,
				mode,
				level,
				new Date().getDate(),
				recent.map((x) => x.line),
			);
			say(text);
			if (text)
				sessionStorage.setItem(
					"cat-lines",
					JSON.stringify([...recent, { line: text, at: Date.now() }]),
				);
		} catch {
			say(joke(topic, mode, level, 1));
		}
	}, [topic, mode, level, ready]);
	const today = now ? day(now, data?.timezone || "UTC") : "";
	const days = data?.days ?? [];
	const end = days.length
		? days.reduce(
				(max, d) => (d.date.localeCompare(max) > 0 ? d.date : max),
				"",
			)
		: today;
	const n = period === "Today" ? 1 : period === "7 days" ? 7 : 30;
	const anchor = n === 1 ? today : end;
	const from = anchor ? dateAt(anchor, n - 1) : "";
	const rows = anchor
		? days.filter((d) => d.date >= from && d.date <= anchor)
		: [];
	const tokens = (list: typeof rows) =>
		sum(list.flatMap((d) => d.models.map((m) => total(m.tokens))));
	const dates = Object.groupBy(days, (d) => d.date);
	const points = Array.from({ length: anchor ? 84 : 0 }, (_, i) => {
		const label = dateAt(anchor, 83 - i);
		return { label, value: tokens(dates[label] ?? []) };
	});
	const models = rows.flatMap((d) => d.models);
	const prices = models
		.map((m) => price(m.model, m.tokens))
		.filter((x) => x !== null);
	const value = sum(prices);
	const night = !!now && (now.getHours() < 6 || now.getHours() >= 18);
	const state = transition(
		event,
		offline,
		night,
		route === "dashboard" && !days.length && !browser?.days.length,
	);
	const link = (path: string) => `/${path}${demo ? "?demo" : ""}`;
	async function load(file: File) {
		react("load");
		try {
			if (file.size > 10_000_000) throw Error();
			const raw = JSON.parse(await file.text());
			if (raw?.kind === "tokencat.browser") {
				const next = trimBrowser(browserSnapshot.parse(raw), retention);
				store("browser", JSON.stringify(next));
				if (demo) {
					location.assign(location.pathname);
					return;
				}
				keepBrowser(next);
				notify(`Browser activity imported. Agent save unchanged.`);
				react("import");
				return;
			}
			const next = prune(snapshot.parse(raw), retention);
			if (demo) {
				store("data", JSON.stringify(next));
				location.assign(location.pathname);
				return;
			}
			save(next);
			notify(`Imported ${next.days.length} daily groups.`);
			store("data", JSON.stringify(next));
			react("import");
		} catch (err) {
			notify(
				err instanceof DOMException
					? "File permission denied."
					: "Invalid snapshot. Choose an aggregate JSON export from TokenCat.",
			);
			react("error");
		}
	}
	function clear() {
		if (!confirm("Delete local TokenCat usage and settings in this browser?"))
			return;
		try {
			for (const key of [
				"mode",
				"level",
				"theme",
				"data",
				"browser",
				"retention",
			])
				localStorage.removeItem(`tc:${key}`);
			for (const k of Object.keys(localStorage))
				if (k.startsWith("tc:pending:") || k.startsWith("tc:device:"))
					localStorage.removeItem(k);
			sessionStorage.removeItem("cat-lines");
			sessionStorage.removeItem("sound");
			location.assign("/dashboard");
		} catch {
			notify("Storage permission denied.");
		}
	}
	function download() {
		const url = URL.createObjectURL(
			new Blob([JSON.stringify(data)], { type: "application/json" }),
		);
		const a = document.createElement("a");
		a.href = url;
		a.download = "usage.local.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
	function beep() {
		const a = new AudioContext(),
			o = a.createOscillator(),
			g = a.createGain();
		o.type = "square";
		o.frequency.value = 520;
		g.gain.value = 0.035;
		o.connect(g);
		g.connect(a.destination);
		o.start();
		o.stop(a.currentTime + 0.08);
		o.onended = () => void a.close();
	}
	const controls = (
		<div className="row">
			<input
				hidden
				ref={input}
				type="file"
				accept="application/json"
				onChange={(e) => {
					const file = e.target.files?.[0];
					if (file) void load(file);
					e.target.value = "";
				}}
			/>
			<button
				className="primary"
				type="button"
				onClick={() => input.current?.click()}
			>
				↑ Import JSON
			</button>
			{data && !demo && (
				<button type="button" onClick={download}>
					{browser ? "Export agents" : "Export"}
				</button>
			)}
			{!data && !browser?.days.length && <a href="/dashboard?demo">Try demo</a>}
		</div>
	);
	const [pose, previewPose] = useState("");
	const world = (
		<World
			state={pose || state}
			night={night || dark}
			react={(e) => {
				previewPose("");
				react(e);
				if (sound) beep();
			}}
		/>
	);
	const report = (
		<PixelPanel title="Footprint coverage">
			<div className="row">
				<PixelAvatar id="item-water-drop" size={32} />
				<span>Water, energy &amp; carbon · unavailable</span>
			</div>
			<PixelProgressBar value={impact("agent").coverage} />
			<p>
				{browser?.days.length
					? "0% coverage for browser activity and agent records"
					: data
						? "0% applicable factors for agent records"
						: "No usage imported"}{" "}
				· No water-per-token conversion.
			</p>
			{route === "environment" ? (
				<>
					<button
						type="button"
						aria-expanded={water}
						onClick={() => {
							showWater(!water);
							react("water");
						}}
					>
						Water details
					</button>
					{water && (
						<p>
							Direct cooling consumption only. Indirect consumption and
							withdrawal unavailable.
						</p>
					)}
					<h3>Research reference only</h3>
					<p>
						{reference.provider} · {reference.workload} · {reference.directMl}{" "}
						mL · {reference.wh} Wh · {reference.gCO2e} g CO₂e
					</p>
					<p>
						{reference.method}. {reference.boundary} {reference.limitations}
					</p>
					<a href={reference.source}>Google · {reference.published}</a>
				</>
			) : (
				<a href={link("environment")}>Read methodology →</a>
			)}
		</PixelPanel>
	);
	const breakdown = (
		<>
			<PixelPanel title="Provider log">
				<div className="row">
					<PixelAvatar id="item-gpu" size={32} />
					Local records
				</div>
				{providers.map((p) => {
					const list = rows.filter((d) => d.provider === p);
					return (
						<div className="pair" key={p}>
							<span>{p === "Codex" ? "Codex · unspecified" : p}</span>
							<b>
								{list.length ? `${fmt(tokens(list))} tokens` : "No records"}
							</b>
						</div>
					);
				})}
				<p>
					{demo ? "Synthetic preview" : "Imported snapshots only"} · optional
					upload in Player
				</p>
				<a href={link("connect")}>Collector setup →</a>
			</PixelPanel>
			<PixelPanel title="Model log">
				{models.length ? (
					[...new Set(models.map((m) => m.model))].map((m) => (
						<div key={m} className="pair">
							<span>{m}</span>
							<b>
								{fmt(
									sum(
										models
											.filter((x) => x.model === m)
											.map((x) => total(x.tokens)),
									),
								)}
							</b>
						</div>
					))
				) : (
					<p>No models recorded in this period.</p>
				)}
				{(["input", "output", "cached", "reasoning"] as const).map((k) => (
					<div className="pair" key={k}>
						<span>{k}</span>
						<b>{fmt(sum(models.map((x) => x.tokens[k])))}</b>
					</div>
				))}
			</PixelPanel>
		</>
	);
	const isReport = route === "dashboard" || route === "stats";
	return (
		<div className={dark ? "game dark" : "game"}>
			<header>
				<a className="brand" href={link("")}>
					<PixelAvatar id="mascot_icon" size={48} />
					TokenCat
				</a>
				<nav>
					{nav.map((path, i) => (
						<a
							key={path}
							aria-current={path === route ? "page" : undefined}
							href={link(path)}
						>
							{["HQ", "Stats", "Footprint", "Model Dex", "Settings"][i]}
						</a>
					))}
					<a href={link("leaderboard")}>Arena</a>
					<a href={link("profile")}>Player</a>
				</nav>
				<button
					type="button"
					aria-label="Toggle theme"
					onClick={() => {
						store("theme", dark ? "light" : "dark");
						theme(!dark);
					}}
				>
					{dark ? "☀" : "☾"}
				</button>
			</header>
			<main>
				{offline && (
					<PixelToast>
						Offline · local controls available on this page
					</PixelToast>
				)}
				{demo && (
					<aside>
						SYNTHETIC DEMO · No real records <a href={`/${route}`}>Exit demo</a>
					</aside>
				)}
				{route === "" ? (
					<div className="landing">
						<h1>
							Artificial intelligence.
							<br />
							<em>Natural stupidity.</em>
						</h1>
						<p>
							Track your prompts. Flex your brainrot. Question your life
							choices.
						</p>
						<div className="row">
							<a className="primary btn" href="/dashboard">
								▶ Start tracking
							</a>
							<a className="btn" href="/dashboard?demo">
								Explore demo
							</a>
						</div>
						{world}
						<div className="caption">
							<span>◆ Local only · No account required</span>
							<span>Room 01 · Mochi HQ</span>
						</div>
					</div>
				) : route === "dev/sprite-lab" ? (
					<Lab />
				) : (
					<>
						<div className="heading">
							<h1>{titles[route]}</h1>
							{(isReport || route === "connect") && controls}
						</div>
						{data?.incomplete && (
							<aside>
								Incomplete snapshot · Some records were unavailable or rejected.
								Check collector diagnostics.
							</aside>
						)}
						{message && <PixelToast>{message}</PixelToast>}
						{["dashboard", "pet", "environment"].includes(route) && (
							<>
								{world}
								<PixelDialog>
									<PixelAvatar id="mascot_portrait" size={56} />
									<b>Mochi · {pose || state}</b>
									{route === "dashboard" && (
										<select
											aria-label="Mochi animation"
											value={pose}
											onChange={(e) => previewPose(e.target.value)}
										>
											<option value="">Auto</option>
											{Object.keys(mappings).map((k) => (
												<option key={k} value={k}>
													{k}
												</option>
											))}
										</select>
									)}
									<span>{line || "Local mode"}</span>
									<small>
										{resolveState(pose || state).fallback
											? "Static pose"
											: "Animated"}
									</small>
								</PixelDialog>
							</>
						)}
						{isReport ? (
							!days.length && !browser?.days.length ? (
								<PixelPanel title="No save data">
									<p>
										Import a TokenCat JSON snapshot to see your usage. Missing
										records do not indicate inactivity.
									</p>
									<a href="/connect">Set up the local collector →</a>
								</PixelPanel>
							) : (
								<>
									<div className="heading">
										<PixelTabs
											items={["Today", "7 days", "30 days"]}
											value={period}
											onChange={range}
										/>
										<span>
											{days.length
												? `Through ${anchor} · ${data?.timezone}`
												: "Browser activity"}
										</span>
									</div>
									{browser && <BrowserReport data={browser} period={period} />}
									{days.length > 0 && (
										<>
											<div className="metrics">
												{[
													[
														"Today · tokens",
														fmt(tokens(days.filter((d) => d.date === today))),
													],
													["Agent tokens", fmt(tokens(rows))],
													[
														"Agent prompts",
														fmt(sum(rows.map((d) => d.prompts))),
													],
													[
														"API estimate",
														value === null ? "—" : `$${value.toFixed(4)}`,
													],
												].map(([k, v]) => (
													<div key={k}>
														{k}
														<strong>{v}</strong>
													</div>
												))}
											</div>
											<p>
												{demo
													? "Synthetic groups only"
													: "Imported groups only · coverage may be incomplete"}{" "}
												· — unavailable ·{" "}
												{browser
													? "Browser activity reported separately"
													: "No browser import"}{" "}
												· {fmt(sum(rows.map((d) => d.sessions)))} session-days ·
												USD estimate covers {prices.length}/{models.length}{" "}
												model rows, not spending.
											</p>
											<div className="columns">
												<PixelPanel title="Daily tokens">
													<PixelChart points={points.slice(-n)} />
													<PixelTooltip
														text={points
															.slice(-n)
															.map((p) => `${p.label} · ${fmt(p.value)}`)
															.join(" / ")}
													>
														Read daily values
													</PixelTooltip>
												</PixelPanel>
												<PixelPanel title="12-week activity">
													<PixelHeatmap points={points} />
													<PixelTooltip
														text={points
															.map((p) => `${p.label} · ${fmt(p.value)}`)
															.join(" / ")}
													>
														Read 12-week values
													</PixelTooltip>
													<p>
														Blank = unknown · peak{" "}
														{fmt(
															points.reduce<number | null>(
																(max, p) =>
																	p.value === null
																		? max
																		: Math.max(max ?? 0, p.value),
																null,
															),
														)}{" "}
														tokens in 12 weeks
													</p>
												</PixelPanel>
												{breakdown}
												{report}
												<PixelPanel title="Latest achievements">
													<Pose state="Celebrating" />
													<PixelBadge>Preview</PixelBadge>
													<div className="row">
														{available
															.filter((a) => a.asset_id.startsWith("ach-"))
															.map((a) => (
																<PixelAvatar
																	key={a.asset_id}
																	id={a.asset_id}
																	size={64}
																	label={a.asset_id
																		.slice(4)
																		.replaceAll("-", " ")}
																/>
															))}
													</div>
													<p>
														Icon preview only · rewards arrive in milestone 5.
													</p>
												</PixelPanel>
											</div>
										</>
									)}
								</>
							)
						) : route === "environment" ? (
							report
						) : route === "providers" ? (
							<>
								<p>Last 7 days in snapshot · no live connections</p>
								<div className="columns">{breakdown}</div>
								<p>
									Claude Code and Codex CLI · synthetic tests only. Codex
									Desktop · partial local validation. Antigravity · experimental
									v2 cache. Browser adapters · experimental JSON imports.
								</p>
							</>
						) : route === "achievements" ? (
							<Museum />
						) : ["leaderboard", "profile", "public"].includes(route) ? (
							demo ? (
								<p>Cloud tools are disabled in demo mode.</p>
							) : (
								<Arena route={route} player={player} />
							)
						) : route === "settings" ? (
							<PixelPanel title="Local preferences">
								<div className="row">
									<label htmlFor="humor">
										Humor{" "}
										<PixelDropdown
											id="humor"
											value={mode}
											onChange={(e) => {
												choose(e.target.value);
												store("mode", e.target.value);
											}}
										>
											{modes.map((m) => (
												<option key={m}>{m}</option>
											))}
										</PixelDropdown>
									</label>
									<label htmlFor="intensity">
										Intensity{" "}
										<PixelDropdown
											id="intensity"
											value={level}
											onChange={(e) => {
												intensity(+e.target.value);
												store("level", e.target.value);
											}}
										>
											<option value="0">Off</option>
											<option value="1">Gentle</option>
											<option value="2">Full</option>
										</PixelDropdown>
									</label>
									<label>
										<input
											type="checkbox"
											checked={sound}
											onChange={() => {
												if (!sound) beep();
												sessionStorage.setItem("sound", sound ? "no" : "yes");
												mute(!sound);
											}}
										/>{" "}
										Room sound · this tab
									</label>
								</div>
								<p>{line}</p>
								<p>
									<label>
										Browser retention{" "}
										<select
											disabled={demo}
											value={retention}
											onChange={(e) => {
												const limit = e.target.value;
												if (
													Number(limit) &&
													!confirm(
														"Permanently trim older browser records now and on future imports?",
													)
												)
													return;
												retain(limit);
												store("retention", limit);
												if (browser) {
													const local = trimBrowser(browser, limit);
													keepBrowser(local);
													store("browser", JSON.stringify(local));
												}
												if (data) {
													const local = prune(data, limit);
													save(local);
													store("data", JSON.stringify(local));
												}
											}}
										>
											<option value="0">Until cleared</option>
											<option value="30">30 days</option>
											<option value="90">90 days</option>
											<option value="365">365 days</option>
										</select>
									</label>
								</p>
								<p>
									Applied when opening a local save or importing a snapshot.
									Manage optional cloud saves in Player.
								</p>
								<div className="row">
									{data && !demo && (
										<button type="button" onClick={download}>
											Export JSON
										</button>
									)}
									<button type="button" onClick={clear}>
										Clear local data
									</button>
									<a href="/dev/sprite-lab">Sprite lab</a>
								</div>
							</PixelPanel>
						) : route === "connect" ? (
							<PixelPanel title="Local collector">
								<p>
									Run from the repository root. Replace DIR with the JSONL
									directory you want to allow. Only use --consent if you agree
									to local parsing.
								</p>
								<pre>
									pnpm collect scan --consent --codex DIR --file
									usage.local.json
								</pre>
								<p>
									Use --claude DIR or --antigravity DIR for other adapters.
									Import the resulting snapshot above. Agent and browser saves
									are separate.
								</p>
								<h3>The Dependency · Chromium</h3>
								<p>
									In TokenCat, allow each provider separately. Choose Export
									JSON, then import that file here. A new browser export
									replaces the previous browser snapshot and preserves agent
									data.
								</p>
								<a href={link("dashboard")}>Back to HQ</a>
							</PixelPanel>
						) : (
							<p>
								Planned ·{" "}
								{route === "pet"
									? "Companion progression"
									: "No public data or accounts available yet."}
							</p>
						)}
					</>
				)}
			</main>
			<footer>
				<span>TokenCat / Local-first</span>
				<a href="/dev/sprite-lab">Sprite lab</a>
				<a href="/connect">Collector guide</a>
				{route === "" && <span>{line}</span>}
			</footer>
		</div>
	);
}
