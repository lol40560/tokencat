import { useEffect, useState } from "react";
import type { Snapshot } from "../../../packages/shared";
import { dateIn, type BrowserSnapshot } from "../../../packages/shared/browser";
import {
	registry,
	scenario,
	independent,
} from "../../../packages/environment-engine";
import { betaLines } from "../../../packages/humor-engine/beta";
import { asset, available } from "../../../packages/ui/assets";
import { Pose } from "./poses";
import { wrap, type PrivateDay } from "./wrap";
type Props = { a: Snapshot | null; b: BrowserSnapshot | null; demo: boolean };
const fmt = (n: number | null) =>
	n === null
		? "Unknown"
		: n.toLocaleString("en-US", { maximumFractionDigits: 5 });
function Punchline() {
	const [line, set] = useState("");
	useEffect(() => {
		if (
			localStorage.getItem("tc:mode") !== "Off" &&
			localStorage.getItem("tc:level") !== "0"
		)
			set(betaLines[Math.floor(Date.now() / 60000) % betaLines.length]);
	}, []);
	return line ? <p>MOCHI · {line}</p> : null;
}
async function drawCard(
	title: string,
	lines: string[],
	story: boolean,
	cells: boolean[],
	badges: string[],
) {
	const c = document.createElement("canvas");
	c.width = story ? 1080 : 1600;
	c.height = story ? 1920 : 900;
	const ctx = c.getContext("2d");
	if (!ctx) throw Error();
	await document.fonts.ready;
	ctx.imageSmoothingEnabled = false;
	const ink = "#30372b",
		cream = "#fffeea",
		green = "#bbcb9d";
	function fill(color: string, x: number, y: number, w: number, h: number) {
		if (ctx) {
			ctx.fillStyle = color;
			ctx.fillRect(x, y, w, h);
		}
	}
	fill(ink, 0, 0, c.width, c.height);
	fill(cream, 16, 16, c.width - 32, c.height - 32);
	fill(green, 36, 36, c.width - 72, story ? 500 : 200);
	async function sprite(id: string, x: number, y: number, w: number) {
		const img = new Image();
		img.src = asset(id)?.src ?? "";
		await img.decode();
		ctx?.drawImage(img, x, y, w, w);
	}
	await sprite(
		"mascot_portrait",
		story ? 380 : 1290,
		story ? 183 : 42,
		story ? 320 : 192,
	);
	ctx.fillStyle = ink;
	ctx.font = '42px "Press Start 2P"';
	ctx.fillText(title, 76, story ? 145 : 139, c.width - 160);
	const y = story ? 640 : 292;
	const stride = story ? 80 : cells.length ? 43 : 57;
	if (!cells.length)
		await sprite(
			"item-water-drop",
			story ? 415 : 1300,
			story ? 1410 : 350,
			story ? 250 : 180,
		);
	ctx.font = 'bold 42px "Pixelify Sans"';
	lines.forEach((s, i) => {
		const width = story || cells.length ? c.width - 152 : 1140;
		const baseline = y + i * stride;
		fill("#dedec4", 76, baseline + 12, width, 2);
		ctx.fillStyle = ink;
		ctx.fillText(s, 76, baseline, width);
	});
	const cols = story ? 31 : 55;
	cells.forEach((on, i) => {
		fill(
			on ? "#466237" : "#dedec4",
			76 + (i % cols) * 18,
			(story ? 1470 : 712) + Math.floor(i / cols) * 18,
			15,
			15,
		);
	});
	for (const [i, id] of badges.entries())
		await sprite(id, c.width - 120 - i * 96, story ? c.height - 156 : 710, 76);
	ctx.fillStyle = ink;
	ctx.font = '26px "Press Start 2P"';
	ctx.fillText("TokenCat", story ? 76 : 1078, c.height - 63);
	return c.toDataURL("image/png");
}
function Share({
	title,
	lines,
	cells = [],
	badges = [],
	profile = false,
}: {
	title: string;
	lines: string[];
	cells?: boolean[];
	badges?: string[];
	profile?: boolean;
}) {
	const [story, set] = useState(false),
		[consent, allow] = useState(false),
		[link, include] = useState(false),
		[error, warn] = useState("");
	async function download() {
		try {
			let url = "";
			if (link) {
				const auth = JSON.parse(
					sessionStorage.getItem("tokencat-auth") || "null",
				);
				if (!auth?.access_token) throw Error();
				const res = await fetch("/api/hall", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${auth.access_token}`,
					},
					body: JSON.stringify({ op: "account", data: {} }),
				});
				const { profile: p } = await res.json();
				if (!p?.is_public || p.suspended || !p.handle) throw Error();
				url = `${location.origin}/u/${p.handle}`;
			}
			const a = document.createElement("a");
			a.download = story ? "TokenCat-story.png" : "TokenCat-card.png";
			a.href = await drawCard(
				title,
				url ? [...lines, url] : lines,
				story,
				cells,
				badges,
			);
			a.click();
			allow(false);
			warn("");
		} catch {
			warn(
				"Export failed. Check your public profile in Player or uncheck its link.",
			);
		}
	}
	return (
		<div className="share">
			<h3>Private export</h3>
			<label>
				Image size{" "}
				<select
					value={story ? "story" : "wide"}
					onChange={(e) => set(e.target.value === "story")}
				>
					<option value="wide">Horizontal · 1600 × 900</option>
					<option value="story">Story · 1080 × 1920</option>
				</select>
			</label>
			{profile && (
				<label>
					<input
						type="checkbox"
						checked={link}
						onChange={(e) => {
							allow(false);
							include(e.target.checked);
						}}
					/>{" "}
					Include my public character URL
				</label>
			)}
			<label>
				<input
					type="checkbox"
					checked={consent}
					onChange={(e) => allow(e.target.checked)}
				/>{" "}
				Export this summary to a local file. Nothing is posted.
			</label>
			<button
				className="primary"
				type="button"
				disabled={!consent}
				onClick={download}
			>
				Save PNG
			</button>
			<p role="status">{error}</p>
		</div>
	);
}
function Simulation({ compact = false }: { compact?: boolean }) {
	const [index, choose] = useState(1),
		[n, num] = useState(100),
		[days, period] = useState<1 | 30>(1);
	const r = registry[index],
		s = scenario(index, n, days);
	const lines = [
		s.label,
		`${n} per day × ${days} ${days === 1 ? "day" : "days"} · ${r.provider}`,
		`Direct · ${fmt(s.directMl)} mL ≈ ${fmt(s.bottles)} × 500 mL`,
		`Indirect · ${s.indirectMl === null ? "Unknown" : `${fmt(s.indirectMl)} mL (US)`}`,
		`Energy · ${fmt(s.wh)} Wh`,
		`Carbon · ${fmt(s.gCO2e)} g CO₂e ${index ? "(US grid)" : ""}`,
		r.version,
		index
			? "Sample means · different geographic boundaries"
			: "Median reference repeated · not an expected total",
	];
	return (
		<section className="panel">
			<div className="row">
				<Pose state="drinking" />
				<h2>What If Simulator</h2>
			</div>
			<div className="row">
				<label>
					Reference{" "}
					<select value={index} onChange={(e) => choose(+e.target.value)}>
						{registry.map((v, i) => (
							<option key={v.version} value={i}>
								{v.provider}
							</option>
						))}
					</select>
				</label>
				<label>
					Queries per day{" "}
					<input
						type="number"
						value={n}
						min="1"
						max="100000"
						onChange={(e) =>
							num(Math.max(1, Math.min(100000, Math.floor(+e.target.value))))
						}
					/>
				</label>
				<select
					aria-label="Scenario period"
					value={days}
					onChange={(e) => period(+e.target.value === 30 ? 30 : 1)}
				>
					<option value={1}>Daily</option>
					<option value={30}>Monthly · 30 days</option>
				</select>
			</div>
			<div className="drop">
				<div>
					<div
						className="tank"
						role="img"
						aria-label="Direct consumption compared with one 500 mL bottle"
					>
						<div style={{ height: `${Math.min(100, s.bottles * 100)}%` }} />
					</div>
					<small>500 mL scale · capped</small>
				</div>
				<div>
					<b>{s.label}</b>
					{lines.slice(1, 6).map((line) => (
						<div className="pair" key={line}>
							{line}
						</div>
					))}
				</div>
			</div>
			<p>
				{lines.at(-1)}. {r.limitations}
			</p>
			<details>
				<summary>Methodology · {r.version}</summary>
				<p>
					{r.workload}. {r.basis}. {r.boundary} {r.method}
				</p>
				<p>
					Per reference unit · {r.wh} Wh · {r.directMl} mL direct ·{" "}
					{fmt(r.indirectMl)} indirect mL · {r.gCO2e} g CO₂e.
				</p>
				<a href={r.source}>
					{r.provider} · {r.published}
				</a>
			</details>
			{!compact && (
				<Share key={lines.join()} title="The Last Drop" lines={lines} />
			)}
		</section>
	);
}
export function Drop({ a, b, drink }: Props & { drink: () => void }) {
	const [details, show] = useState(false);
	const [sim, mode] = useState(false);
	const providers = [
		...new Set([...(a?.days ?? []), ...(b?.days ?? [])].map((d) => d.provider)),
	];
	return (
		<div className="reports">
			<div className="row">
				<button type="button" onClick={() => mode(false)} aria-pressed={!sim}>
					Scientific Report
				</button>
				<button type="button" onClick={() => mode(true)} aria-pressed={sim}>
					What If Simulator
				</button>
			</div>
			{sim ? (
				<Simulation />
			) : (
				<section className="panel">
					<div className="row">
						<Pose state="drinking" />
						<h2>Personal coverage · {providers.length ? "0%" : "Unknown"}</h2>
					</div>
					<p>
						No recorded workload matches a published inference distribution. A
						UI action can involve multiple requests. A coding task cannot be
						converted into a prompt count.
					</p>
					{providers.map((p) => (
						<div key={p} className="pair">
							{p}
							<b>No applicable factor</b>
						</div>
					))}
					<p>
						On-site and grid water, energy and carbon remain unknown.
						Consumption is water used up. Withdrawal includes water that may
						return to the source.
					</p>
					<button
						type="button"
						aria-expanded={details}
						onClick={() => {
							drink();
							show(!details);
						}}
					>
						Water details
					</button>
					{details && (
						<p>
							Direct water is consumed at the facility. Indirect water can be
							consumed while producing electricity. The same cooling technology
							can have different impacts in different watersheds.
						</p>
					)}
					<details open>
						<summary>Evidence &amp; limitations</summary>
						{registry.map((r) => (
							<p key={r.version}>
								<a href={r.source}>
									{r.provider} · {r.published}
								</a>{" "}
								· {r.version}
								<br />
								{r.workload}. {r.boundary} {r.limitations}
							</p>
						))}
						<p>
							<a href={independent.source}>
								Li et al. · {independent.published}
							</a>{" "}
							· {independent.basis}
						</p>
					</details>
					<Share
						title="The Last Drop"
						lines={[
							"Scientific report · no matching workload",
							"Direct consumption · Unknown",
							"Grid water · Unknown",
							"Energy · Unknown",
							"Carbon · Unknown",
							"No personal measurements",
							"TokenCat registry v2",
						]}
					/>
				</section>
			)}
			<Punchline />
		</div>
	);
}
export function Wrapped({ a, b, demo }: Props) {
	const [cloud, setRows] = useState<PrivateDay[]>(),
		[notice, tell] = useState(""),
		[earned, setEarned] = useState<string[]>([]);
	const latest =
		(cloud ?? [...(a?.days ?? []), ...(b?.days ?? [])])
			.map((d) => d.date)
			.sort()
			.at(-1) ?? dateIn(new Date(), "UTC");
	const [period, pick] = useState("Monthly"),
		[end, date] = useState(""),
		[badges, select] = useState<string[]>([]);
	const w = wrap(a, b, end || latest, period, cloud);
	const lines = [
		`${demo ? "DEMO · " : ""}${period} · ${w.first} – ${w.last}`,
		`Observed browser prompts · ${fmt(w.prompts)}`,
		`Recorded agent tokens · ${fmt(w.tokens)}`,
		`Favorite by observed prompts · ${w.favorite}`,
		`Known model labels · ${fmt(w.models)}`,
		`API equivalent · ${w.cost === null ? "Unknown" : `$${fmt(w.cost)}`} (${w.pricing} ${cloud ? "agent rows" : "model rows"})`,
		`Mochi type · ${w.persona}`,
		`${w.incomplete ? "Incomplete · " : ""}Observed days only · environmental impact unknown`,
		cloud
			? "Private sync · UTC days only"
			: `Local calendars · ${a?.timezone ?? "—"} / ${b?.timezone ?? "—"}`,
	];
	async function load() {
		tell("");
		date("");
		select([]);
		if (cloud) {
			setRows(undefined);
			setEarned([]);
			return;
		}
		try {
			const session = JSON.parse(
				sessionStorage.getItem("tokencat-auth") || "null",
			);
			if (!session?.access_token) throw Error();
			const res = await fetch("/api/hall", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${session.access_token}`,
				},
				body: JSON.stringify({ op: "account", data: {} }),
			});
			if (!res.ok) throw Error();
			const result = await res.json();
			setRows(result.calendar);
			setEarned(result.achievements ?? []);
		} catch {
			tell(
				"Sign in through Player to use private UTC aggregates. Local files remain available.",
			);
		}
	}
	return (
		<div className="reports">
			<div className="row">
				{!demo && (
					<button type="button" onClick={load}>
						{cloud ? "Use local files" : "Use synced UTC days"}
					</button>
				)}
				{notice && <p role="status">{notice}</p>}
				{["Daily", "Weekly", "Monthly", "Yearly"].map((k) => (
					<button
						type="button"
						key={k}
						aria-pressed={k === period}
						onClick={() => pick(k)}
					>
						{k}
					</button>
				))}
				<input
					type="date"
					min="2000-01-01"
					max="2100-12-31"
					aria-label="Calendar date"
					value={end || latest}
					onChange={(e) => {
						if (e.target.validity.valid) date(e.target.value);
					}}
				/>
			</div>
			<section className="panel">
				<div className="row">
					<Pose state="celebrating" />
					<h2>{w.persona}</h2>
				</div>
				{lines.map((line) => (
					<div className="pair" key={line}>
						{line}
					</div>
				))}
				<div className="tiles">
					{w.cells.map((on, i) => (
						<i key={String(i) + w.first} data-seen={on} />
					))}
				</div>
				<p>
					Filled cells indicate observation. Blank days have unknown activity.
					Estimated prices cover supported model rows only.{" "}
					{w.incomplete ? "Incomplete or flagged data." : ""}
				</p>
				{cloud && (
					<p>
						Choose earned achievements for the image · {earned.length} available
					</p>
				)}
				{available
					.filter(
						(x) => x.asset_id.startsWith("ach-") && earned.includes(x.asset_id),
					)
					.map((x) => (
						<label key={x.asset_id}>
							<input
								type="checkbox"
								onChange={(e) =>
									select(
										e.target.checked
											? [...badges, x.asset_id]
											: badges.filter((k) => k !== x.asset_id),
									)
								}
							/>
							{x.asset_id.slice(4)}
						</label>
					))}
				<Share
					key={lines.join() + badges.join()}
					title="AI Wrapped"
					lines={lines}
					badges={badges}
					cells={w.cells}
					profile={!demo}
				/>
			</section>
			<details>
				<summary>Explore a separate hypothetical scenario</summary>
				<Simulation compact />
			</details>
			<Punchline />
		</div>
	);
}
