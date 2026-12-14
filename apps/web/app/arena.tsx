"use client";
import {
	createClient,
	type Session,
	type SupabaseClient,
} from "@supabase/supabase-js";
import { useEffect, useState, useEffectEvent } from "react";
import { PixelAvatar } from "../../../packages/ui";
import { social } from "../../../packages/humor-engine/social";
import {
	type Account,
	type Board,
	type Sheet,
	type Metric,
	metrics,
	scopes,
	categories,
	shares,
	factions,
	titles,
	score,
	upload,
	settings,
} from "./cloud";
import { Pose } from "./poses";
import { available } from "../../../packages/ui/assets";
type Config = { url: string; key: string; site: string };
type Client = { db: SupabaseClient; site: string; session: Session | null };
type Call = <T>(op: string, data?: unknown) => Promise<T>;
class Failure extends Error {
	constructor(
		message: string,
		readonly retry = false,
	) {
		super(message);
	}
}
function reason(e: unknown) {
	return e instanceof Failure
		? e.message
		: "Could not complete this action. Check connection and settings.";
}
function request(client: Client): Call {
	return async (op, data = {}) => {
		const token = (await client.db.auth.getSession()).data.session
			?.access_token;
		const response = await fetch("/api/hall", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			body: JSON.stringify({ op, data }),
		});
		const result = await response.json();
		if (!response.ok)
			throw new Failure(
				result.error || "Unavailable",
				response.status === 429 || response.status >= 500,
			);
		return result;
	};
}
function Line({ topic }: { topic: keyof typeof social }) {
	const [text, set] = useState("");
	useEffect(() => {
		const list = social[topic];
		if (
			localStorage.getItem("tc:mode") !== "Off" &&
			localStorage.getItem("tc:level") !== "0"
		)
			set(list[new Date().getDate() % list.length]);
	}, [topic]);
	return text ? (
		<div className="arc-line">
			<PixelAvatar id="mascot_icon" size={32} />
			{text}
		</div>
	) : null;
}
export function Arena({ route, player }: { route: string; player?: string }) {
	const [client, set] = useState<Client | null>(),
		[failed, fail] = useState(false);
	useEffect(() => {
		let alive = true,
			unsub = () => {};
		void (async () => {
			const c: Config | null = await (
				await fetch("/api/hall", { cache: "no-store" })
			).json();
			if (!c) {
				set(null);
				return;
			}
			const db = createClient(c.url, c.key, {
				auth: {
					flowType: "pkce",
					storageKey: "tokencat-auth",
					storage: sessionStorage,
				},
			});
			const site = /^https?:\/\//.test(c.site)
				? new URL(c.site).origin
				: location.origin;
			if (!alive) return;
			const watch = db.auth.onAuthStateChange((_event, session) => {
				if (alive) set({ db, session, site });
			});
			unsub = () => watch.data.subscription.unsubscribe();
		})().catch(() => fail(true));
		return () => {
			alive = false;
			unsub();
		};
	}, []);
	if (failed)
		return <p role="alert">Cloud unavailable. Local HQ remains available.</p>;
	if (client === undefined) return <p role="status">Loading player data…</p>;
	return (
		<div className="arena">
			<div className="row">
				<a href="/leaderboard">Arena</a>
				<a href="/profile">My account</a>
				<a href="/achievements">Museum</a>
				<a href="/connect">Import guide</a>
			</div>
			{route === "leaderboard" ? (
				<Ranks client={client} />
			) : !client ? (
				<section className="panel">
					<Pose state="sleeping" />
					<h2>Local edition</h2>
					<p>
						Cloud access is disabled. Local saves and the extension still work.
					</p>
				</section>
			) : route === "public" ? (
				<Character client={client} name={player ?? ""} />
			) : client.session ? (
				<Control
					key={client.session.user.id}
					client={client}
					uid={client.session.user.id}
				/>
			) : (
				<Login db={client.db} />
			)}
		</div>
	);
}
function Login({ db }: { db: SupabaseClient }) {
	const [message, set] = useState(""),
		[pending, busy] = useState(false);
	async function auth(type: string, values?: FormData) {
		busy(true);
		try {
			const cred = {
				email: String(values?.get("email")).trim(),
				password: String(values?.get("password")),
			};
			const res =
				type === "github" || type === "google"
					? await db.auth.signInWithOAuth({
							provider: type,
							options: { redirectTo: `${location.origin}/profile` },
						})
					: type === "signup"
						? await db.auth.signUp({
								...cred,
								options: { emailRedirectTo: `${location.origin}/profile` },
							})
						: await db.auth.signInWithPassword(cred);
			set(
				res.error
					? "Sign-in failed. Check credentials, email confirmation or provider setup."
					: type === "signup"
						? "Check your inbox if confirmation is required."
						: "Signing in…",
			);
		} catch {
			set("Cannot reach authentication service.");
		} finally {
			busy(false);
		}
	}
	return (
		<div className="columns">
			<section className="panel">
				<h2>Player access</h2>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						void auth(
							((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)
								?.value,
							new FormData(e.currentTarget),
						);
					}}
				>
					<label>
						Email
						<input required type="email" name="email" autoComplete="email" />
					</label>
					<label>
						Password
						<input
							required
							type="password"
							minLength={8}
							name="password"
							autoComplete="current-password"
						/>
					</label>
					<div className="row">
						<button
							disabled={pending}
							type="submit"
							className="primary"
							value="login"
						>
							Sign in
						</button>
						<button disabled={pending} type="submit" value="signup">
							Create account
						</button>
					</div>
				</form>
				<p role="status">{message}</p>
				<div className="row">
					{(["github", "google"] as const).map((v) => (
						<button key={v} type="button" onClick={() => auth(v)}>
							{v === "github" ? "GitHub" : "Google"}
						</button>
					))}
				</div>
				<p>OAuth requires provider setup.</p>
			</section>
			<section className="panel">
				<Pose state="coding" />
				<h2>Private by default</h2>
				<p>
					Sign-in does not upload usage, publish your character or enter a
					competition. Each needs separate consent. Your session lives in this
					tab.
				</p>
				<Line topic="account" />
			</section>
		</div>
	);
}
function Ranks({ client }: { client: Client | null }) {
	const [metric, pick] = useState<Metric>("tokens"),
		[period, range] = useState("week"),
		[scope, filter] = useState("All"),
		[term, find] = useState(""),
		[page, turn] = useState(0),
		[board, set] = useState<Board>(),
		[error, warn] = useState(""),
		[nonce, refresh] = useState(0);
	// biome-ignore lint/correctness/useExhaustiveDependencies: Refresh explicitly repeats an unchanged query.
	useEffect(() => {
		let live = true;
		set(undefined);
		warn("");
		if (client)
			void request(client)<Board>("board", {
				metric,
				period,
				scope,
				term,
				offset_rows: page * 10,
			})
				.then((x) => {
					if (live) set(x);
				})
				.catch((e) => {
					if (live) warn(reason(e));
				});
		return () => {
			live = false;
		};
	}, [client, metric, period, scope, term, page, nonce]);
	const rows = board?.rows ?? [];
	return (
		<>
			<div className="arc-filter">
				<label>
					Event
					<select
						value={metric}
						onChange={(e) => {
							pick(e.target.value as Metric);
							turn(0);
						}}
					>
						{metrics.map((m) => (
							<option key={m} value={m}>
								{categories[m][0]}
							</option>
						))}
					</select>
				</label>
				<label>
					Period
					<select
						value={period}
						onChange={(e) => {
							range(e.target.value);
							turn(0);
						}}
					>
						{["Daily", "Weekly", "Monthly", "All time"].map((p, i) => (
							<option key={p} value={["day", "week", "month", "all"][i]}>
								{p}
							</option>
						))}
					</select>
				</label>
				<label>
					Provider
					<select
						value={scope}
						onChange={(e) => {
							filter(e.target.value);
							turn(0);
						}}
					>
						{scopes.map((x) => (
							<option key={x}>{x}</option>
						))}
					</select>
				</label>
				<label>
					Find player
					<input
						type="search"
						placeholder="username"
						maxLength={24}
						value={term}
						onChange={(e) => {
							find(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
							turn(0);
						}}
					/>
				</label>
			</div>
			<section className="stage">
				<div className="pair">
					<h2>{categories[metric][0]}</h2>
					<span>UTC · {categories[metric][1]}</span>
				</div>
				<div className="podium">
					{[2, 1, 3].map((n) => {
						const row = rows.find((r) => r.place === n);
						return (
							<div key={n} className={`step step${n}`}>
								{n === 1 && <span className="crown" />}
								{row ? (
									<>
										<PixelAvatar id="mascot_portrait" size={64} />
										<a href={`/u/${row.handle}`}>@{row.handle}</a>
									</>
								) : (
									<span>{n === 1 ? <Pose state="idle" /> : "—"}</span>
								)}
								<b>#{n}</b>
							</div>
						);
					})}
				</div>
			</section>
			<section className="panel">
				<div className="pair">
					<h2>Standings</h2>
					<small>Private beta · Public competition disabled</small>
					<span>
						My rank {board?.mine ? `#${board.mine}` : "—"} ·{" "}
						{board?.total ?? "—"} entries
					</span>
					<button type="button" onClick={() => refresh(nonce + 1)}>
						Refresh
					</button>
				</div>
				{!client ? (
					<p>Local edition · Cloud rankings are disabled.</p>
				) : error ? (
					<p role="alert">{error}</p>
				) : !board ? (
					<p role="status">Checking scores…</p>
				) : !rows.length ? (
					<p>
						{term
							? "No matching eligible players."
							: "No eligible scores yet. Unreviewed activity stays private."}
					</p>
				) : (
					<div className="rank-table">
						<table>
							<thead>
								<tr>
									{[
										"Rank",
										"Player",
										"Faction",
										"Score",
										"Percentile",
										"Move",
									].map((t) => (
										<th key={t}>{t}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rows.map((r) => (
									<tr key={r.handle}>
										<td>#{r.place}</td>
										<td>
											<a href={`/u/${r.handle}`}>@{r.handle}</a>
										</td>
										<td>
											<b className="badge">{r.faction}</b>
										</td>
										<td data-name="Score">{score(metric, r.score)}</td>
										<td data-name="Percentile">{r.percentile}%</td>
										<td>
											{r.change === null
												? "—"
												: r.change > 0
													? `+ ${r.change}`
													: r.change}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
				<div className="pair">
					<button type="button" disabled={!page} onClick={() => turn(page - 1)}>
						Previous
					</button>
					Page {page + 1}
					<button
						type="button"
						disabled={(board?.total ?? 0) <= (page + 1) * 10}
						onClick={() => turn(page + 1)}
					>
						Next
					</button>
				</div>
				<p>
					Complete, reviewed submissions only · Self-reported usage. No provider
					billing verification. Estimated cost uses supported model prices.{" "}
					{board && `Updated ${board.asOf.slice(0, 19).replace("T", " ")} UTC`}
				</p>
			</section>
			<Line topic="arena" />
		</>
	);
}
function Character({ client, name }: { client: Client; name: string }) {
	const [s, set] = useState<Sheet | null>(),
		[note, notify] = useState("");
	useEffect(() => {
		let live = true;
		void request(client)<Sheet | null>("sheet", name)
			.then((x) => {
				if (live) set(x);
			})
			.catch(() => set(null));
		return () => {
			live = false;
		};
	}, [client, name]);
	async function action(op: string) {
		try {
			await request(client)(op, name);
			notify(op === "block" ? "Player blocked." : "Report submitted.");
			if (op === "block") set(null);
		} catch (e) {
			notify(reason(e));
		}
	}
	if (!s)
		return (
			<section className="panel">
				<Pose state="sleeping" />
				<h2>{s === null ? "Private or unavailable" : "Loading character…"}</h2>
				{note}
			</section>
		);
	return (
		<>
			<section className="panel">
				<div className="row">
					<PixelAvatar id="mascot_portrait" size={128} />
					<div>
						<h2>@{s.handle}</h2>
						<b className="badge">{s.faction}</b> {s.title}
						<p>{s.bio}</p>
					</div>
				</div>
				<a href={`/u/${name}`}>
					{client.site}/u/{name}
				</a>
				{s.achievements && (
					<div className="row">
						<h3>Achievements</h3>
						{s.achievements.length
							? s.achievements.map((a) => (
									<PixelAvatar key={a} id={a} label={a} size={64} />
								))
							: "None earned"}
					</div>
				)}
			</section>
			<section className="panel">
				<h2>Published activity</h2>
				{s.metrics.length ? (
					s.metrics.map((m) => (
						<div key={m.metric} className="pair">
							<span>
								{categories[m.metric][0]} {m.place && `#${m.place}`}
							</span>
							<b>
								{score(m.metric, m.score)} · {categories[m.metric][1]}
							</b>
						</div>
					))
				) : (
					<p>No approved scores shared.</p>
				)}
				{s.providers?.map((p) => (
					<div className="pair" key={p.provider}>
						{p.provider}
						<b>
							{p.tokens !== null
								? `${p.tokens} tokens`
								: p.prompts !== null
									? `${p.prompts} prompts`
									: "—"}
						</b>
					</div>
				))}
				{s.heatmap && (
					<>
						<h3>12 weeks · published days</h3>
						<div className="arc-map">
							{Array.from({ length: 84 }, (_, i) => 83 - i).map((offset) => (
								<span
									key={offset}
									data-on={s.heatmap?.includes(offset)}
									title={`${offset} days ago`}
								/>
							))}
						</div>
					</>
				)}
				<p>UTC · All retained, approved values. Client-reported activity.</p>
			</section>
			{client.session && (
				<div className="row">
					{["block", "spam", "abuse", "inflation"].map((k) => (
						<button key={k} type="button" onClick={() => action(k)}>
							{k === "block" ? "Block" : `Report ${k}`}
						</button>
					))}
					<span role="status">{note}</span>
				</div>
			)}
			<Line topic="profile" />
		</>
	);
}
export function Museum() {
	return (
		<section className="panel">
			<Pose state="celebrating" />
			<h2>Achievement collection</h2>
			<div className="row">
				{available
					.filter((a) => a.asset_id.startsWith("ach-"))
					.map((a) => (
						<figure key={a.asset_id}>
							<PixelAvatar id={a.asset_id} size={96} />
							<figcaption>
								{a.asset_id.slice(4).replaceAll("-", " ")}
							</figcaption>
						</figure>
					))}
			</div>
			<p>
				Collection preview. Only earned badges can appear on a shared profile.
			</p>
		</section>
	);
}
function Control({ client, uid }: { client: Client; uid: string }) {
	const [account, set] = useState<Account>(),
		[msg, note] = useState(""),
		[busy, lock] = useState(false),
		[device, select] = useState(""),
		[queued, queue] = useState(false),
		[attempt, attempted] = useState(0),
		[epoch, refresh] = useState(0);
	const [pairCode, display] = useState("");
	const key = `tc:pending:${uid}`,
		deviceKey = `tc:device:${uid}`;
	const rpc = request(client);
	function discard() {
		localStorage.removeItem(key);
		queue(false);
		attempted(0);
	}
	function choose(id: string) {
		localStorage.setItem(deviceKey, id);
		select(id);
	}
	const apply = useEffectEvent((a: Account) => updateAccount(a));
	function updateAccount(a: Account) {
		set(a);
		const id = a.device || localStorage.getItem(deviceKey) || "";
		choose(
			a.devices.some((d) => d.device_id === id && !d.connection) ? id : "",
		);
		const pending = localStorage.getItem(key);
		if (
			pending &&
			a.preferences.sync_enabled &&
			a.devices.some((d) => d.device_id === JSON.parse(pending).device)
		)
			queue(true);
		else discard();
	}
	// biome-ignore lint/correctness/useExhaustiveDependencies: Refresh after an upload reloads the device revision.
	useEffect(() => {
		let live = true;
		void request(client)<Account>("account")
			.then((a) => {
				if (live) apply(a);
			})
			.catch((e) => note(reason(e)));
		return () => {
			live = false;
		};
	}, [client, epoch]);
	async function run(op: string, data: unknown = {}) {
		lock(true);
		note("");
		try {
			display("");
			if (op === "pair") {
				const res = await rpc<{ code: string }>("pair", data);
				display(res.code);
				refresh((x) => x + 1);
				return;
			}
			if (op === "logout" || op === "delete") {
				if (op === "delete") {
					if (
						prompt(
							"Permanently delete your account and cloud data? Type DELETE.",
						) !== "DELETE"
					)
						return;
					await rpc("delete", "DELETE");
				}
				discard();
				localStorage.removeItem(deviceKey);
				await client.db.auth.signOut({ scope: "local" });
				sessionStorage.removeItem("tokencat-auth");
				location.replace("/profile");
				return;
			}
			if (op === "sync") {
				if ((await client.db.auth.getSession()).data.session?.user.id !== uid)
					throw new Failure("Session changed. Sign in again.");
				const pending = localStorage.getItem(key);
				const payload = upload.parse(JSON.parse(pending || "null"));
				await rpc("sync", payload);
				if (localStorage.getItem(key) === pending) discard();
				refresh((x) => x + 1);
				note("Sync complete. Private aggregates updated.");
				return;
			}
			const next = await rpc<Account>(op, data);
			updateAccount(next);
			note(
				op === "withdraw"
					? "Sync disabled. Cloud usage and device registrations removed."
					: "Saved.",
			);
		} catch (e) {
			if (op === "sync" && (!(e instanceof Failure) || e.retry)) {
				attempted((n) => n + 1);
				note("Upload pending. Automatic retries stop after four attempts.");
			} else {
				if (op === "sync") attempted(4);
				note(reason(e));
			}
		} finally {
			lock(false);
		}
	}
	const syncQueued = useEffectEvent(() => {
		void run("sync");
	});
	useEffect(() => {
		if (!queued || busy || attempt >= 4 || !account?.preferences.sync_enabled)
			return;
		const retry = () => {
			if (navigator.onLine) syncQueued();
		};
		const timer = setTimeout(retry, [300, 5000, 30000, 90000][attempt]);
		window.addEventListener("online", retry);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("online", retry);
		};
	}, [queued, busy, attempt, account]);
	function prepare(source: "agent" | "browser") {
		try {
			const d = account?.devices.find((x) => x.device_id === device);
			if (!d) return;
			const saved = localStorage.getItem(
				source === "agent" ? "tc:data" : "tc:browser",
			);
			if (!saved) throw Error();
			if (localStorage.getItem(key))
				throw new Failure("An upload is already pending.");
			const payload = upload.parse({
				version: 1,
				device,
				batch: crypto.randomUUID(),
				revision: d.revision + 1,
				[source]: JSON.parse(saved),
			});
			if (!(payload.agent || payload.browser)?.days.length) throw Error();
			localStorage.setItem(key, JSON.stringify(payload));
			attempted(0);
			queue(true);
			note("Queued on this device.");
		} catch {
			note(
				"Import a valid, non-empty snapshot at HQ first. Check local storage space.",
			);
		}
	}
	if (!account) return <p role="status">{msg || "Loading account…"}</p>;
	const { profile: p, preferences: pref } = account;
	function download() {
		const a = document.createElement("a");
		a.href = URL.createObjectURL(
			new Blob(
				[
					JSON.stringify({
						version: 1,
						email: client.session?.user.email,
						...account,
					}),
				],
				{ type: "application/json" },
			),
		);
		a.download = "tokencat-cloud.local.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 2000);
	}
	return (
		<>
			<div className="pair">
				<span>{client.session?.user.email}</span>
				<button type="button" onClick={() => run("logout")}>
					Sign out
				</button>
			</div>
			<div role="status">{busy ? "Saving…" : msg}</div>
			<div className="columns">
				<section className="panel">
					<div className="row">
						<PixelAvatar id="mascot_portrait" size={64} />
						<h2>{p.is_public ? "Public character" : "Private character"}</h2>
					</div>
					<form
						key={JSON.stringify([p, pref.retention_days])}
						onSubmit={(e) => {
							e.preventDefault();
							const f = new FormData(e.currentTarget);
							const pub = f.has("public");
							const data = settings.safeParse({
								handle: f.get("handle"),
								bio: f.get("bio"),
								title: f.get("title"),
								faction: f.get("faction"),
								retention: Number(f.get("retention")),
								public: pub,
								ranking: pub && f.has("ranking"),
								card: pub && f.has("card"),
								share: pub ? f.getAll("share") : [],
							});
							if (data.success) {
								if (
									data.data.retention < pref.retention_days &&
									!confirm("Permanently remove older cloud rows?")
								)
									return;
								void run("settings", data.data);
							} else note("Check username, bio and retention.");
						}}
					>
						<label>
							Username
							<input
								name="handle"
								pattern="[a-z0-9_]{3,24}"
								required
								defaultValue={p.handle ?? ""}
								placeholder="3–24 lowercase letters, digits or _"
							/>
						</label>
						<label>
							Bio
							<input name="bio" maxLength={140} defaultValue={p.bio} />
						</label>
						<div className="row">
							<label>
								Faction
								<select name="faction" defaultValue={p.faction}>
									{factions.map((f) => (
										<option key={f}>{f}</option>
									))}
								</select>
							</label>
							<label>
								Title
								<select name="title" defaultValue={p.title}>
									{titles.map((t) => (
										<option key={t}>{t}</option>
									))}
								</select>
							</label>
						</div>
						<label>
							Retain cloud usage for days
							<input
								name="retention"
								type="number"
								min="1"
								max="3650"
								required
								defaultValue={pref.retention_days}
							/>
						</label>
						<fieldset>
							<legend>Visibility</legend>
							<label>
								<input
									name="public"
									type="checkbox"
									defaultChecked={p.is_public}
								/>{" "}
								Publish username, bio, faction and title
							</label>
							<label>
								<input
									name="ranking"
									type="checkbox"
									defaultChecked={p.ranking}
								/>{" "}
								Enter rankings for selected metrics
							</label>
							<label>
								<input name="card" type="checkbox" defaultChecked={p.card} />{" "}
								Enable public SVG card
							</label>
						</fieldset>
						<fieldset>
							<legend>Share only selected data</legend>
							{shares.map((k) => (
								<label key={k}>
									<input
										type="checkbox"
										name="share"
										value={k}
										defaultChecked={p.share.includes(k)}
									/>
									{metrics.includes(k as Metric)
										? categories[k as Metric][0]
										: k}
								</label>
							))}
						</fieldset>
						<p>
							Public pages and cards can be copied. Turning off visibility
							removes future access at the source.
						</p>
						<button type="submit" disabled={busy} className="primary">
							Save character
						</button>
					</form>
					{p.is_public && (
						<>
							<p>
								<a href={`/u/${p.handle}`}>View character</a>
							</p>
							<button type="button" onClick={() => run("hide")}>
								Make private now
							</button>
							{p.card && (
								<>
									<a href={`/api/card/${p.handle}.svg`}>Preview SVG</a>
									<pre>{`![TokenCat](${client.site}/api/card/${p.handle}.svg)`}</pre>
								</>
							)}
						</>
					)}
					{account.actions
						.filter((a) => a.kind === "block")
						.map((a) => (
							<button
								type="button"
								key={a.handle}
								onClick={() => run("unblock", a.handle)}
							>
								Unblock {a.handle}
							</button>
						))}
				</section>
				<section className="panel">
					<Pose
						state={
							queued
								? "coding"
								: pref.sync_enabled
									? "philosophical"
									: "sleeping"
						}
					/>
					<h2>Device sync</h2>
					<p>
						Import a collector or extension JSON file at HQ. Upload only the
						chosen daily counts, provider, timezone, known models and estimates.
						New snapshots replace that device’s previous source. An upload may
						retry while this page is open.
					</p>
					{!pref.sync_enabled ? (
						<button
							type="button"
							disabled={busy}
							onClick={() => run("consent")}
						>
							Allow private cloud sync
						</button>
					) : (
						<>
							<button
								type="button"
								disabled={busy}
								onClick={() => run("register")}
							>
								Register this device
							</button>
							<h3>Automatic UTC feeds</h3>
							<p>
								Pair one installation per independent source. Use only your own
								settings screen. A code works once for ten minutes. Revoking
								removes the device and its uploads. Agent uploads include a
								daily fingerprint of session sets for duplicate detection.
							</p>
							<div className="row">
								{["browser", "agent"].map((kind) => (
									<button
										key={kind}
										type="button"
										disabled={busy}
										onClick={() => run("pair", kind)}
									>
										Pair {kind}
									</button>
								))}
							</div>
							{pairCode && (
								<label>
									Private connection code
									<input
										readOnly
										value={pairCode}
										onFocus={(e) => e.currentTarget.select()}
									/>
								</label>
							)}
							{account.devices.map((d, i) => (
								<div className="pair" key={d.device_id}>
									<button
										type="button"
										disabled={queued || !!d.connection}
										aria-pressed={device === d.device_id}
										onClick={() => choose(d.device_id)}
									>
										Device {i + 1} · v{d.revision} {d.connection}
									</button>
									<small>{d.last_sync?.slice(0, 10) ?? "New"}</small>
									<button
										type="button"
										onClick={() => {
											if (confirm("Revoke this device and delete its rows?"))
												void run("revoke", { device: d.device_id });
										}}
									>
										Revoke
									</button>
								</div>
							))}
							{device && (
								<div className="row">
									{(["agent", "browser"] as const).map((k) => (
										<button
											type="button"
											key={k}
											disabled={queued || busy}
											onClick={() => prepare(k)}
										>
											Upload {k}
										</button>
									))}
								</div>
							)}
							{queued && (
								<div className="row">
									<span>Pending · {attempt}/4</span>
									<button
										type="button"
										disabled={busy}
										onClick={() => attempted(0)}
									>
										Retry
									</button>
									<button type="button" disabled={busy} onClick={discard}>
										Discard
									</button>
								</div>
							)}
							<p>
								{account.days.length} device-day rows · Experimental counts stay
								out of rankings. Overlapping dates from the same provider use
								one representative row for manual imports, preferring UTC.
								Independent paired feeds take priority and add together.
								Identical sets of agent sessions count once. Partially copied
								logs may overcount. Legacy local days cannot be reassigned to
								UTC.
							</p>
							<h3>Combined private usage</h3>
							{account.combined.map((row) => (
								<div className="pair" key={row.provider}>
									<b>{row.provider}</b>
									<span>
										{row.source === "agent"
											? `${row.tokens ?? "—"} recorded tokens`
											: `${row.prompts ?? "—"} observed prompts · ${row.visible ?? "—"} est. tokens`}
									</span>
								</div>
							))}
							<p>
								Totals require all relevant fields. Dates use the snapshot
								timezone. Only reviewed UTC data can qualify. — means
								unavailable.
							</p>
							{account.days.some((d) => d.suspicious) && (
								<aside>Unusual activity detected. Flagged rows excluded.</aside>
							)}
							{account.days.slice(-10).map((d, i) => (
								<div className="pair" key={String(i) + d.day}>
									<small>
										{d.day} · {d.provider} · Client-reported ·{" "}
										{d.validated
											? "Live-validated adapter"
											: d.supported
												? "Supported source"
												: "Experimental"}{" "}
										{d.suspicious ? "· Suspicious" : ""}
									</small>
									<span>
										{d.incomplete
											? "Incomplete"
											: d.approved
												? "Manually reviewed"
												: "Unvalidated"}
									</span>
								</div>
							))}
							<button
								type="button"
								onClick={() => {
									if (
										confirm(
											"Disable sync and delete all uploaded usage and devices?",
										)
									)
										void run("withdraw");
								}}
							>
								Withdraw sync and erase uploads
							</button>
						</>
					)}
					<h3>Account data</h3>
					<div className="row">
						<button type="button" onClick={download}>
							Export account
						</button>
						<button type="button" onClick={() => run("delete")}>
							Delete account
						</button>
					</div>
					<Line topic="sync" />
				</section>
			</div>
		</>
	);
}
