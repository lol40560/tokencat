import { defineUnlistedScript } from "wxt/utils/define-unlisted-script";
import {
	sites,
	hosts,
	browserModels,
	type Action,
} from "../../../packages/shared/browser";
import type { Reading, Session, Health } from "../lib/types";
import { adapters } from "../lib/adapters";
import { companion } from "../lib/companion";

type Attempt = {
	id: string;
	action: "prompts" | "edits" | "regenerations";
	users: number;
	answers: number;
	previous: Element | null;
	time: number;
	started: boolean;
	streamed: boolean;
	settled: number;
	last: Element | null;
};
type Scope = typeof globalThis & { tokenCatStop?: () => void };
export default defineUnlistedScript(() => {
	const site = sites.find((s) => location.hostname === hosts[s]);
	if (!site || window.top !== window || chrome.extension.inIncognitoContext)
		return;
	const selectors = adapters[site];
	const scope = globalThis as Scope;
	scope.tokenCatStop?.();
	let active = false,
		estimate = false,
		editing = false,
		composing = false,
		attempt: Attempt | undefined,
		health: Health | undefined,
		timedOut = false,
		pet: ReturnType<typeof companion> | undefined,
		muted = false;
	let lastInteraction = 0,
		lastTick = 0,
		checking = false,
		stopped = false;
	const q = (s: string) => document.querySelector(s);
	const query = (s: string) => document.querySelectorAll(s);
	const ac = new AbortController();
	const events = { capture: true, signal: ac.signal };
	const visible = () => !document.hidden && document.hasFocus();
	function send(m: Reading, retry = true) {
		if (stopped) return;
		try {
			chrome.runtime
				.sendMessage(m)
				.then((cfg: Session) => {
					if (!cfg?.active) shutdown();
					else if (m.kind === "hello" && !active) configure(cfg);
				})
				.catch(() => {
					if (retry && m.kind === "event")
						setTimeout(() => send(m, false), 400);
					else shutdown();
				});
		} catch {
			shutdown();
		}
	}
	function status(value: Health) {
		if (health !== value) {
			health = value;
			send({ kind: "health", health: value });
		}
	}
	function model() {
		const picker = q(selectors.model);
		const name =
			picker?.getAttribute("data-model-id") ??
			picker?.getAttribute("aria-label");
		return browserModels.find((m) => m === name);
	}
	function tokens(el: Element | null) {
		if (!estimate || !el) return undefined;
		const body = el.querySelector<HTMLElement>(selectors.body);
		if (
			!body?.getClientRects().length ||
			body.querySelector(
				'input,textarea,[contenteditable="true"],[data-testid*="attachment"],[data-file-id]',
			)
		)
			return undefined;
		// Opt-in only. Do not keep strings, walk hidden history or read the draft.
		// biome-ignore lint/performance/useDomNodeTextContent: omit hidden text from the optional estimate.
		return Math.ceil(body.innerText.length / 4) || undefined;
	}
	function emit(a: Attempt, action: Action, el: Element | null = null) {
		send({
			kind: "event",
			id: a.id,
			action,
			model: model(),
			estimate: tokens(el),
		});
	}
	function monitor() {
		if (!active || stopped) return;
		if (!q(selectors.composer)) {
			if (!attempt) status("Degraded");
		} else if (!timedOut) status("Ready");
		const a = attempt;
		if (!a) return;
		const now = performance.now();
		if (now - a.time > (a.started ? 300000 : 25000)) {
			attempt = undefined;
			timedOut = true;
			status("Degraded");
			return;
		}
		if (q(selectors.failure)) {
			status("Degraded");
			timedOut = true;
			attempt = undefined;
			return;
		}
		const users = query(selectors.user),
			answers = query(selectors.assistant);
		const last = answers.item(answers.length - 1);
		const fresh = !!last && (answers.length > a.answers || last !== a.previous);
		const busy =
			!!q(selectors.stop) ||
			(!!last &&
				(last.matches(selectors.stream) ||
					!!last.querySelector(selectors.stream)));
		if (!a.started) {
			const accepted = a.action !== "prompts" || users.length > a.users;
			if (!accepted || (!busy && answers.length <= a.answers)) return;
			a.started = true;
			timedOut = false;
			emit(
				a,
				a.action,
				a.action === "prompts" ? users.item(users.length - 1) : null,
			);
			emit(a, "starts");
			status("Ready");
			pet?.react(a.action === "regenerations");
		}
		if (busy) {
			a.streamed = true;
			a.settled = 0;
			if (fresh || a.action !== "prompts") a.last = last;
			return;
		}
		if (!last || (!fresh && a.action === "prompts")) return;
		const done =
			last.matches(selectors.done) ||
			!!last.querySelector(selectors.done) ||
			!!last.closest("article")?.querySelector(selectors.done);
		if (!done && !a.streamed) return;
		if (!done && (!a.settled || a.last !== last)) {
			a.settled = now;
			a.last = last;
			return;
		}
		if (!done && now - a.settled < 650) return;
		emit(a, "completions", fresh ? last : null);
		attempt = undefined;
	}
	function arm(action: Attempt["action"]) {
		if (!active || composing || q(selectors.stop)) return;
		monitor();
		if (attempt && !attempt.started && performance.now() - attempt.time < 500)
			return;
		const answers = query(selectors.assistant);
		attempt = {
			id: crypto.randomUUID(),
			action,
			users: query(selectors.user).length,
			answers: answers.length,
			previous: answers.item(answers.length - 1),
			time: performance.now(),
			started: false,
			streamed: false,
			settled: 0,
			last: null,
		};
		editing = false;
	}
	function touch(e: Event) {
		if (active && e.isTrusted && visible()) {
			const now = Date.now();
			if (now - lastInteraction > 60000) lastTick = now;
			lastInteraction = now;
		}
	}
	document.addEventListener("pointerdown", touch, events);
	document.addEventListener("wheel", touch, events);
	document.addEventListener(
		"input",
		(e) => {
			if (e.target instanceof Element && e.target.closest(selectors.composer))
				touch(e);
		},
		events,
	);
	document.addEventListener(
		"compositionstart",
		() => {
			composing = true;
		},
		events,
	);
	document.addEventListener(
		"compositionend",
		() => {
			composing = false;
		},
		events,
	);
	document.addEventListener(
		"keydown",
		(e) => {
			if (
				!active ||
				!e.isTrusted ||
				!(e.target instanceof Element) ||
				!e.target.closest(selectors.composer)
			)
				return;
			if (
				e.key !== "Enter" ||
				e.shiftKey ||
				e.ctrlKey ||
				e.altKey ||
				e.metaKey ||
				e.isComposing ||
				composing ||
				e.repeat ||
				e.keyCode === 229
			)
				return;
			touch(e);
			arm(editing ? "edits" : "prompts");
		},
		events,
	);
	document.addEventListener(
		"click",
		(e) => {
			if (!active || !e.isTrusted || !(e.target instanceof Element)) return;
			const el = e.target;
			if (el.closest('[disabled],[aria-disabled="true"]')) return;
			if (el.closest(selectors.stop)) {
				attempt = undefined;
				return;
			}
			if (el.closest(selectors.edit)) {
				editing = true;
				return;
			}
			if (el.closest(selectors.retry)) {
				arm("regenerations");
				return;
			}
			if (el.closest(selectors.resubmit)) {
				arm("edits");
				return;
			}
			if (
				el.closest(selectors.send) &&
				!el.closest('[disabled],[aria-disabled="true"]')
			)
				arm(editing ? "edits" : "prompts");
			if (el.closest('a[href],button[aria-label="Cancel" i]')) {
				editing = false;
				attempt = undefined;
			}
		},
		events,
	);
	const reset = () => {
		timedOut = false;
		composing = false;
		attempt = undefined;
		editing = false;
		status("Waiting");
	};
	window.addEventListener("popstate", reset, events);
	window.navigation?.addEventListener(
		"currententrychange",
		() => {
			editing = false;
			if (!attempt || attempt.users > 0) reset();
		},
		events,
	);
	window.addEventListener(
		"pagehide",
		() => {
			attempt = undefined;
			lastTick = 0;
		},
		events,
	);
	window.addEventListener(
		"blur",
		() => {
			lastTick = 0;
		},
		events,
	);
	document.addEventListener(
		"visibilitychange",
		() => {
			lastTick = 0;
		},
		events,
	);
	const observer = new MutationObserver(() => {
		if (checking || !attempt) return;
		checking = true;
		queueMicrotask(() => {
			checking = false;
			monitor();
		});
	});
	const check = window.setInterval(monitor, 350);
	const beat = window.setInterval(() => {
		if (!active) return;
		const now = Date.now();
		if (
			visible() &&
			now - lastInteraction < 60000 &&
			lastTick &&
			now - lastTick <= 12000
		)
			send({ kind: "tick", ms: now - lastTick });
		else send({ kind: "hello" });
		lastTick = visible() && now - lastInteraction < 60000 ? now : 0;
	}, 5000);
	function shutdown() {
		if (stopped) return;
		stopped = true;
		active = false;
		attempt = undefined;
		ac.abort();
		observer.disconnect();
		pet?.remove();
		clearInterval(check);
		clearInterval(beat);
		chrome.runtime.onMessage.removeListener(message);
		delete scope.tokenCatStop;
	}
	function configure(cfg: Session) {
		if (!cfg.active) {
			shutdown();
			return;
		}
		active = true;
		estimate = cfg.estimate;
		observer.observe(document.body, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeFilter: [
				"aria-busy",
				"data-is-streaming",
				"data-complete",
				"disabled",
				"class",
			],
		});
		if (!cfg.companion || muted !== !cfg.jokes) {
			pet?.remove();
			pet = undefined;
		}
		muted = !cfg.jokes;
		if (cfg.companion && !pet) pet = companion(cfg.jokes);
		monitor();
	}
	function message(
		m: { kind: string; cfg: Session },
		sender: chrome.runtime.MessageSender,
		reply: (v: boolean) => void,
	) {
		if (m.kind !== "configure" || sender.id !== chrome.runtime.id) return;
		reply(true);
		configure(m.cfg);
	}
	scope.tokenCatStop = shutdown;
	chrome.runtime.onMessage.addListener(message);
	send({ kind: "hello" });
});
