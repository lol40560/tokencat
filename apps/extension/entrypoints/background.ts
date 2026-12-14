/// <reference types="chrome" />
import { connect, disconnect, push, status, pruneQueue } from "../lib/feed";
import { defineBackground } from "wxt/utils/define-background";
import {
	sites,
	hosts,
	origin,
	type Site,
} from "../../../packages/shared/browser";
import { migrate, record, trim, type Ledger } from "../lib/ledger";
import type { Control, Reading, Session } from "../lib/types";
const scriptId = (p: Site) => `tokencat-${p.toLowerCase()}`;
const permitted = (site: Site) =>
	chrome.permissions.contains({ origins: [origin(site)] });
function session(l: Ledger, site: Site): Session {
	const { paused, estimate, companion, jokes } = l.prefs;
	const x = l.prefs.sites[site];
	return {
		active: x.enabled && !paused && !x.paused,
		estimate,
		companion,
		jokes,
	};
}
async function sync(l: Ledger) {
	const registered = await chrome.scripting.getRegisteredContentScripts();
	for (const site of sites) {
		const prefs = l.prefs.sites[site];
		if (!(await permitted(site)))
			Object.assign(prefs, {
				enabled: false,
				paused: false,
				health: "Waiting",
			});
		const cfg = session(l, site),
			id = scriptId(site);
		const exists = registered.some((s) => s.id === id);
		if (!cfg.active && exists)
			await chrome.scripting.unregisterContentScripts({ ids: [id] });
		if (cfg.active && !exists)
			await chrome.scripting.registerContentScripts([
				{
					id,
					matches: [origin(site)],
					js: ["observer.js"],
					runAt: "document_idle",
					persistAcrossSessions: true,
				},
			]);
		if (!exists && !cfg.active) continue;
		// Only ask for tabs matching a consented origin. The URL is never read.
		const tabs = await chrome.tabs.query({ url: origin(site) });
		for (const t of tabs) {
			if (!t.id || t.incognito) continue;
			try {
				await chrome.tabs.sendMessage(
					t.id,
					{ kind: "configure", cfg },
					{ frameId: 0 },
				);
			} catch {
				if (cfg.active)
					await chrome.scripting
						.executeScript({ target: { tabId: t.id }, files: ["observer.js"] })
						.catch(() => {
							prefs.health = "Degraded";
						});
			}
		}
	}
}
export default defineBackground(() => {
	let queue = Promise.resolve();
	function enqueue<T>(job: () => Promise<T>) {
		const run = queue.then(job);
		queue = run.then(
			() => {},
			() => {},
		);
		return run;
	}
	const secure = chrome.storage.local.setAccessLevel({
		accessLevel: "TRUSTED_CONTEXTS",
	});
	async function read() {
		await secure;
		const l = migrate((await chrome.storage.local.get("ledger")).ledger);
		const size = (l.utc?.days.length ?? 0) + l.data.days.length;
		trim(l);
		if ((l.utc?.days.length ?? 0) + l.data.days.length !== size) {
			await save(l);
			await pruneQueue(l);
		}
		return l;
	}
	const save = (ledger: Ledger) => chrome.storage.local.set({ ledger });
	async function refresh() {
		const l = await read();
		await sync(l);
		await save(l);
	}
	async function release(site: Site) {
		if (!(await permitted(site))) return true;
		return chrome.permissions
			.remove({ origins: [origin(site)] })
			.catch(() => false);
	}
	async function control(
		m:
			| Control
			| {
					kind: "pair" | "disconnect" | "diagnose" | "retry";
					code: string;
					origin: string;
			  },
	) {
		if (m.kind === "pair") {
			await connect(m.code, m.origin);
			await push(await read(), true);
		}
		if (m.kind === "disconnect") await disconnect();
		if (m.kind === "retry") await push(await read(), true);
		if (["pair", "disconnect", "diagnose", "retry"].includes(m.kind))
			return { status: await status() };
		let accessRemaining = false;
		if (m.kind === "erase") {
			const l = migrate(undefined);
			await disconnect();
			await chrome.storage.local.clear();
			await sync(l);
			for (const site of sites)
				if (!(await release(site))) accessRemaining = true;
			return { prefs: l.prefs, data: l.data, accessRemaining };
		}
		const l = await read(),
			p = l.prefs;
		if (m.kind === "enable" || m.kind === "revoke" || m.kind === "pauseSite") {
			if (!sites.includes(m.site)) throw Error();
			const local = p.sites[m.site];
			if (m.kind === "enable") {
				if (!(await permitted(m.site))) throw Error();
				local.enabled = true;
				local.paused = false;
			} else if (m.kind === "pauseSite") local.paused = !local.paused;
			else {
				local.enabled = false;
				local.paused = false;
			}
			local.health = "Waiting";
		}
		if (
			m.kind === "toggle" &&
			["paused", "estimate", "companion", "jokes"].includes(m.key)
		)
			p[m.key] = !p[m.key];
		if (m.kind === "retention" && [7, 30, 90, 365].includes(m.value)) {
			p.retention = m.value as typeof p.retention;
			trim(l);
			await pruneQueue(l);
		}
		if (
			m.kind === "port" &&
			Number.isInteger(m.value) &&
			m.value >= 1024 &&
			m.value <= 65535
		)
			p.port = m.value;
		if (m.kind !== "view") {
			await save(l);
			await sync(l);
			if (m.kind === "revoke") accessRemaining = !(await release(m.site));
		}
		await save(l);
		return { prefs: p, data: l.data, accessRemaining };
	}
	let scheduled = false;
	function schedule() {
		if (scheduled) return;
		scheduled = true;
		setTimeout(() => {
			scheduled = false;
			void enqueue(async () => push(await read())).catch(() => {});
		}, 1200);
	}
	chrome.runtime.onStartup.addListener(schedule);
	async function receive(m: Reading, sender: chrome.runtime.MessageSender) {
		const site = sites.find((s) => sender.origin === `https://${hosts[s]}`);
		if (
			!site ||
			!sender.tab ||
			sender.frameId !== 0 ||
			sender.tab.incognito ||
			!(await permitted(site))
		)
			return { active: false };
		const l = await read(),
			cfg = session(l, site);
		if (!cfg.active) return cfg;
		if (m.kind === "hello") {
			schedule();
			return cfg;
		}
		if (
			m.kind === "health" &&
			["Waiting", "Ready", "Degraded"].includes(m.health)
		)
			l.prefs.sites[site].health = m.health;
		else if (m.kind === "tick" || m.kind === "event") {
			if (m.kind === "tick" && !sender.tab.active) return cfg;
			if (!record(l, site, m)) return cfg;
		} else return cfg;
		await save(l);
		schedule();
		return cfg;
	}
	chrome.runtime.onMessage.addListener((msg, sender, reply) => {
		if (sender.id !== chrome.runtime.id) return false;
		const trusted = sender.origin === `chrome-extension://${chrome.runtime.id}`;
		enqueue<unknown>(() =>
			trusted ? control(msg) : receive(msg, sender),
		).then(reply, () => reply({ error: true, active: false }));
		return true;
	});
	chrome.permissions.onRemoved.addListener(() => void enqueue(refresh));
	chrome.runtime.onInstalled.addListener(() => void enqueue(refresh));
	chrome.runtime.onStartup.addListener(() => void enqueue(refresh));
});
