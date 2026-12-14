import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
	sites,
	hosts,
	origin,
	measured,
	ago,
	dateIn,
	type Site,
	browserSnapshot,
	type BrowserRow,
} from "../../../packages/shared/browser";
import { impact, reference } from "../../../packages/environment-engine";
import { quip } from "../../../packages/humor-engine/browser";
import { fresh } from "./ledger";
import type { Control, Report } from "./types";
import { animate, icon, poses } from "./mochi";
import "@fontsource/press-start-2p/latin-400.css";
import "@fontsource/pixelify-sans/latin-700.css";
import "./pixel.css";
function Mochi({ state: automatic }: { state: string }) {
	const [demo, setDemo] = useState(-1);
	const state = poses[demo] ?? automatic;
	useEffect(() => {
		if (demo < 0) return;
		const t = setTimeout(() => setDemo(-1), 5000);
		return () => clearTimeout(t);
	}, [demo]);
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		if (ref.current) return animate(ref.current, state);
	}, [state]);
	return (
		<button
			type="button"
			aria-label="Next Mochi pose"
			title={state}
			onClick={() => setDemo((demo + 1) % poses.length)}
			style={{
				position: "relative",
				width: 128,
				height: 96,
				flexShrink: 0,
				background: "transparent",
				border: 0,
				boxShadow: "none",
			}}
		>
			<canvas ref={ref} aria-label="Mochi" />
		</button>
	);
}
const fmt = (n: number | null) => n?.toLocaleString("en-US") ?? "—";
const prompts = (rows: BrowserRow[]) => measured(rows.map((r) => r.prompts));
function exportFile(report: Report) {
	const data = browserSnapshot.parse(report.data);
	const url = URL.createObjectURL(
		new Blob([JSON.stringify(data)], { type: "application/json" }),
	);
	const a = document.createElement("a");
	a.href = url;
	a.download = "tokencat-browser.local.json";
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function ConnectionPanel() {
	const [label, set] = useState("Checking…");
	const send = useCallback(async (kind: string, code = "", origin = "") => {
		try {
			const result = await chrome.runtime.sendMessage({ kind, code, origin });
			set(result?.status ?? "Connection failed. Check HQ and the code.");
		} catch {
			set("Connection unavailable.");
		}
	}, []);
	useEffect(() => {
		void send("diagnose");
	}, [send]);
	return (
		<section>
			<h3>Automatic upload</h3>
			<p>
				Optional. Pair only with your own Player account. Send UTC counts,
				models and optional estimates from retained observations for enabled
				sites. Global pause stops uploads. Disconnect stops local delivery.
				Revoke in Player to erase uploads.
			</p>
			<p role="status">{label}</p>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					const f = new FormData(e.currentTarget);
					void send(
						"pair",
						String(f.get("code")).trim(),
						String(f.get("origin")),
					);
					e.currentTarget.reset();
				}}
			>
				<label>
					Trusted HQ origin{" "}
					<input
						type="url"
						name="origin"
						required
						defaultValue="http://127.0.0.1:3377"
					/>
				</label>
				<label>
					One-time code{" "}
					<input type="password" autoComplete="off" name="code" required />
				</label>
				<button type="submit">Connect and upload</button>
			</form>
			<p>
				<button type="button" onClick={() => send("retry")}>
					Retry / status
				</button>{" "}
				<button type="button" onClick={() => send("disconnect")}>
					Disconnect
				</button>
			</p>
		</section>
	);
}
function App({ full }: { full: boolean }) {
	const [report, update] = useState<Report>(),
		[error, warn] = useState(""),
		[busy, setBusy] = useState(false);
	const command = useCallback(async (m: Control) => {
		setBusy(true);
		warn("");
		try {
			if (
				m.kind === "enable" &&
				!(await chrome.permissions.request({ origins: [origin(m.site)] }))
			) {
				warn("Permission denied. Tracking stays off.");
				return;
			}
			const reply = await chrome.runtime.sendMessage(m);
			if (!reply?.prefs) throw Error();
			update(reply);
			if (reply.accessRemaining)
				warn(
					"Tracking stopped. Remove remaining site access in Chrome settings.",
				);
		} catch {
			warn(
				"Cannot update local storage or permissions. Check Chrome site access.",
			);
		} finally {
			setBusy(false);
		}
	}, []);
	useEffect(() => {
		void command({ kind: "view" });
		function change(changes: Record<string, chrome.storage.StorageChange>) {
			if (changes.ledger)
				update((changes.ledger.newValue as Report | undefined) ?? fresh());
		}
		chrome.storage.local.onChanged.addListener(change);
		return () => chrome.storage.local.onChanged.removeListener(change);
	}, [command]);
	if (!report)
		return (
			<main>
				{error || "Loading local counters…"}
				{error && (
					<button
						type="button"
						onClick={() => {
							if (confirm("Erase all extension data and permissions?"))
								void command({ kind: "erase" });
						}}
					>
						Reset extension
					</button>
				)}
			</main>
		);
	const { prefs: p, data } = report;
	const today = dateIn(new Date(), data.timezone);
	const rows = data.days.filter((d) => d.date === today);
	const series = Array.from({ length: 7 }, (_, i) => {
		const date = ago(today, 6 - i);
		return { date, n: prompts(data.days.filter((d) => d.date === date)) };
	});
	const peak = Math.max(1, ...series.map((d) => d.n ?? 0));
	const count = prompts(rows);
	const running = sites.filter(
		(s) => p.sites[s].enabled && !p.sites[s].paused,
	).length;
	const label = p.paused ? "Paused" : running ? `${running}/3 on` : "Off";
	const hq = () =>
		chrome.tabs.create({ url: `http://127.0.0.1:${p.port}/dashboard` });
	function provider(s: Site) {
		const v = p.sites[s];
		return (
			<div className="provider" key={s}>
				<span
					className="lamp"
					data-state={!v.enabled || v.paused || p.paused ? "off" : v.health}
				/>
				<div>
					<b>{s}</b>
					<small>
						{v.enabled
							? p.paused
								? "Global pause"
								: v.paused
									? "Paused"
									: v.health === "Waiting"
										? "Open or reload site"
										: v.health
							: hosts[s]}
					</small>
				</div>
				<strong>{fmt(prompts(rows.filter((d) => d.provider === s)))}</strong>
				{v.enabled ? (
					<>
						<button
							type="button"
							disabled={busy}
							aria-label={`${v.paused ? "Resume" : "Pause"} ${s}`}
							onClick={() => command({ kind: "pauseSite", site: s })}
						>
							{v.paused ? "Resume" : "Pause"}
						</button>
						<button
							type="button"
							disabled={busy}
							aria-label={`Revoke ${s}`}
							title={`Revoke ${s}`}
							onClick={() => command({ kind: "revoke", site: s })}
						>
							{full ? "Revoke" : "×"}
						</button>
					</>
				) : (
					<button
						type="button"
						disabled={busy}
						aria-label={`Allow ${s}`}
						onClick={() => command({ kind: "enable", site: s })}
					>
						+ Allow
					</button>
				)}
			</div>
		);
	}
	return (
		<main className={full ? "full" : "popup"}>
			<header>
				<img src={icon("mascot_icon")?.src} width="32" height="32" alt="" />
				<h1>TokenCat</h1>
				<button
					type="button"
					className="status"
					disabled={busy}
					onClick={() => command({ kind: "toggle", key: "paused" })}
				>
					{p.paused ? "▶ Resume" : "Ⅱ Pause"}
				</button>
				{!full && (
					<button
						type="button"
						aria-label="Settings"
						title="Settings"
						onClick={() => chrome.runtime.openOptionsPage()}
					>
						⚙
					</button>
				)}
			</header>
			{full && <h2>Control Panel</h2>}
			<div className="summary">
				<div>
					<small>NEW PROMPTS</small>
					<div className="score">{fmt(count)}</div>
					<small>Today · {label}</small>
				</div>
				<div className="chart">
					{series.map(({ date, n }) => (
						<div key={date} title={`${date} · ${fmt(n)}`}>
							<div className="track">
								<i
									style={{
										height: `${n ? Math.max(8, Math.round((100 * n) / peak)) : 0}%`,
									}}
								/>
							</div>
							<small>{date.slice(-2)}</small>
						</div>
					))}
				</div>
			</div>
			<div className="dialog">
				<Mochi
					state={
						error
							? "error"
							: p.paused
								? "sleeping"
								: sites.some((s) => p.sites[s].health === "Degraded")
									? "confused"
									: "idle"
					}
				/>
				<div>
					<b>MOCHI</b>
					<div>
						{p.jokes
							? quip(
									p.paused
										? "pause"
										: full
											? "privacy"
											: count
												? rows.some((r) => r.completions) && count % 2 === 0
													? "reply"
													: "prompt"
												: "welcome",
									(count ?? 0) + new Date().getDate(),
								)
							: "Local counters · check upload settings."}
					</div>
				</div>
			</div>
			<section>
				<h3>Site access</h3>
				<p>
					Allow a site to count confirmed activity and focused time locally. No
					message text saved.
				</p>
				{sites.map(provider)}
				{error && <p role="alert">{error}</p>}
			</section>
			<div className="water">
				<img width="24" height="24" src={icon("item-water-drop")?.src} alt="" />
				Water estimate · unavailable
				<span>{impact("browser").coverage}% coverage</span>
			</div>
			{full && (
				<>
					<section>
						<h3>Local activity</h3>
						<p>
							{today} · {data.timezone} · — means unobserved. New prompts
							exclude edits and retries. A degraded adapter cannot confirm the
							current interface. Reload the site or pause it.
						</p>
						<table>
							<thead>
								<tr>
									<th>Day</th>
									<th>New</th>
									<th>Edits</th>
									<th>Retries</th>
									<th>Starts</th>
									<th>Done</th>
									<th>Est. sec</th>
									<th>Est. tokens</th>
								</tr>
							</thead>
							<tbody>
								{series.map(({ date }) => {
									const daily = data.days.filter((d) => d.date === date);
									return (
										<tr key={date}>
											<td>{date.slice(5)}</td>
											{(
												[
													"prompts",
													"edits",
													"regenerations",
													"starts",
													"completions",
													"activeSeconds",
													"visibleTokens",
												] as const
											).map((k) => (
												<td key={k}>{fmt(measured(daily.map((d) => d[k])))}</td>
											))}
										</tr>
									);
								})}
							</tbody>
						</table>
						<p>
							Only visible, focused tabs count. Activity expires after 60
							seconds without interaction. Daily totals include observed values
							only. An interface submission does not identify backend requests
							or workload. The {reference.provider} study concerns a historical
							median text prompt and cannot measure your water consumption.
						</p>
					</section>
					<section>
						<h3>Privacy & companion</h3>
						{(
							[
								[
									"estimate",
									"Estimate visible tokens",
									"Optional. Divide visible message length by four on this device. Discard text immediately. This is not billed usage.",
								],
								[
									"companion",
									"Show miniature Mochi",
									"Drag to move. Hide with × until reload. Mochi avoids interactive controls.",
								],
								[
									"jokes",
									"Enable jokes",
									"Local lines only. No chat content used.",
								],
							] as const
						).map(([key, title, desc]) => (
							<label key={key}>
								<input
									type="checkbox"
									checked={p[key]}
									onChange={() => command({ kind: "toggle", key })}
								/>
								{title}
								<small>{desc}</small>
							</label>
						))}
						<label>
							Keep local activity{" "}
							<select
								value={p.retention}
								onChange={(e) => {
									const value = Number(e.target.value);
									if (
										value >= p.retention ||
										confirm("Remove older counters and duplicate keys now?")
									)
										void command({ kind: "retention", value });
								}}
							>
								{[7, 30, 90, 365].map((n) => (
									<option value={n} key={n}>
										{n} days
									</option>
								))}
							</select>
						</label>
						<label>
							Local HQ port{" "}
							<input
								key={p.port}
								type="number"
								min="1024"
								max="65535"
								defaultValue={p.port}
								onBlur={(e) => {
									if (e.target.validity.valid && e.target.value)
										void command({
											kind: "port",
											value: e.target.valueAsNumber,
										});
								}}
							/>
						</label>
						<p>
							Export the file, then use Import JSON at HQ. Browser imports
							replace only browser counters. Automatic upload requires separate
							pairing. Revoking a site stops new observations and keeps existing
							statistics.
						</p>
						<button
							className="danger"
							type="button"
							onClick={() => {
								if (
									confirm(
										"Erase all extension statistics, settings and site permissions? Exported files and HQ copies remain separate.",
									)
								)
									void command({ kind: "erase" });
							}}
						>
							Erase extension data
						</button>
					</section>
				</>
			)}
			{full && <ConnectionPanel />}
			<footer>
				<button type="button" onClick={() => exportFile(report)}>
					↓ Export JSON
				</button>
				<button className="green" type="button" onClick={hq}>
					▶ Open Headquarters
				</button>
			</footer>
		</main>
	);
}
export function mount(page: string) {
	const el = document.getElementById("root");
	if (el) createRoot(el).render(<App full={page === "options"} />);
}
