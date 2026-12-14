import {
	chromium,
	test,
	expect,
	type BrowserContext,
	type Page,
} from "@playwright/test";
import {
	cpSync,
	mkdtempSync,
	readFileSync,
	writeFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
	hosts,
	sites,
	type Site,
	type BrowserRow,
	browserSnapshot,
} from "../packages/shared/browser";
const build = resolve("apps/extension/.output/chrome-mv3");
const manifest = JSON.parse(readFileSync(join(build, "manifest.json"), "utf8"));
const fixture = (s: Site) => {
	const [composer, send, user, bot] = {
		ChatGPT: [
			'<textarea id="prompt-textarea"></textarea>',
			'data-testid="send-button"',
			'div data-message-author-role="user"',
			'div data-message-author-role="assistant"',
		],
		Claude: [
			'<div contenteditable="true" class="ProseMirror"></div>',
			'aria-label="Send message"',
			'div data-testid="user-message"',
			'div data-testid="assistant-message"',
		],
		Gemini: [
			'<rich-textarea><div contenteditable="true"></div></rich-textarea>',
			'class="send-button"',
			"user-query",
			"model-response",
		],
	}[s];
	return `<!doctype html><html><body><section id="history"><${user}><span class="whitespace-pre-wrap query-text">OLD_PRIVATE</span></${user.split(" ")[0]}></section>
<button data-model-id="${s === "ChatGPT" ? "GPT-5" : s === "Claude" ? "Sonnet 4.6" : "Gemini 3 Pro"}"></button>${composer}<button ${send}>Send</button>
<button aria-label="Edit message">Edit</button><button aria-label="Save and submit">Save</button><button aria-label="Regenerate">Retry</button>
<script>
const log=document.querySelector('section')
window.stream=(action='new')=>{
if(action==='new')log.insertAdjacentHTML('beforeend','<${user}><span class="whitespace-pre-wrap query-text">PRIVATE_PROMPT</span></${user.split(" ")[0]}>')
log.insertAdjacentHTML('beforeend','<${bot} data-is-streaming="true"><span class="markdown standard-markdown">PRIVATE_ANSWER</span></${bot.split(" ")[0]}>')
}
window.done=()=>{const el=log.lastElementChild;el.dataset.isStreaming="false";el.dataset.complete="true"}
</script></body></html>`;
};
const temp = () => mkdtempSync(join(tmpdir(), "tokencat-chromium-"));
async function launch(dir: string, profile: string) {
	const ctx = await chromium.launchPersistentContext(profile, {
		headless: true,
		channel: "chromium",
		viewport: { width: 920, height: 820 },
		args: [
			`--disable-extensions-except=${dir}`,
			`--load-extension=${dir}`,
			"--disable-background-networking",
		],
	});
	await ctx.route("**/*", (r) => {
		const url = new URL(r.request().url());
		const site = sites.find((s) => url.hostname === hosts[s]);
		if (site)
			return r.fulfill({ contentType: "text/html", body: fixture(site) });
		if (url.hostname === "127.0.0.1" || url.protocol === "chrome-extension:")
			return r.continue();
		return r.abort();
	});
	const w =
		ctx.serviceWorkers()[0] ??
		(await ctx.waitForEvent("serviceworker", { timeout: 5000 }));
	const base = w.url().split("/background.js")[0];
	const ui = await ctx.newPage();
	await ui.goto(`${base}/popup.html`);
	await expect(ui.locator(".score")).toBeVisible();
	return { ctx, ui, base };
}
const row = (ui: Page, s: Site) =>
	ui.evaluate(async (site) => {
		const x = await chrome.storage.local.get("ledger");
		return (
			x.ledger as { data: { days: BrowserRow[] } } | undefined
		)?.data.days.find((d: BrowserRow) => d.provider === site) as
			| BrowserRow
			| undefined;
	}, s);
async function visit(ctx: BrowserContext, site: Site) {
	const p = await ctx.newPage();
	await p.goto(`https://${hosts[site]}/synthetic`);
	await p.waitForTimeout(250);
	return p;
}
async function stream(p: Page, action = "new") {
	await p.evaluate(
		(a) =>
			(window as unknown as { stream: (action: string) => void }).stream(a),
		action,
	);
	await p.waitForTimeout(100);
	await p.evaluate(() => (window as unknown as { done: () => void }).done());
}
function pregrant() {
	const dir = temp();
	cpSync(build, dir, { recursive: true });
	// A throwaway test-only manifest permits isolated synthetic origins without a native Chrome prompt.
	const m = {
		...manifest,
		host_permissions: manifest.optional_host_permissions,
	};
	delete m.optional_host_permissions;
	writeFileSync(join(dir, "manifest.json"), JSON.stringify(m));
	return dir;
}
test("shipped manifest is opt-in and cannot track initial history", async () => {
	expect(manifest.permissions.sort()).toEqual(["scripting", "storage"]);
	expect(manifest.optional_host_permissions).toEqual(
		sites.map((s) => `https://${hosts[s]}/*`),
	);
	expect(manifest.host_permissions).toBeUndefined();
	expect(manifest.content_scripts).toBeUndefined();
	expect(manifest.incognito).toBe("not_allowed");
	const { ctx, ui } = await launch(build, "");
	try {
		const p = await visit(ctx, "ChatGPT");
		await p.getByText("Send", { exact: true }).click();
		await stream(p);
		expect(await row(ui, "ChatGPT")).toBeUndefined();
		expect(
			await ui.evaluate(() => chrome.scripting.getRegisteredContentScripts()),
		).toEqual([]);
		expect(
			(await ui.evaluate(() => chrome.permissions.getAll())).origins,
		).toEqual([]);
	} finally {
		await ctx.close();
	}
});
for (const site of sites)
	test(`${site} confirmed activity, streaming, pause, SPA, edits and export`, async () => {
		const dir = pregrant();
		const { ctx, ui, base } = await launch(dir, "");
		try {
			await ui.getByLabel(`Allow ${site}`).click();
			await expect(ui.getByLabel(`Pause ${site}`)).toBeVisible();
			const p = await visit(ctx, site);
			await expect(ui.getByText("Ready", { exact: true })).toBeVisible();
			const editor = p.locator("textarea,[contenteditable]").first();
			await editor.fill("DRAFT_PRIVATE");
			await editor.press("Shift+Enter");
			await editor.dispatchEvent("compositionstart");
			await editor.press("Enter");
			await editor.dispatchEvent("compositionend");
			await stream(p);
			expect((await row(ui, site))?.prompts).toBeFalsy();
			await p.reload();
			await p.waitForTimeout(300);
			await p.getByText("Send", { exact: true }).click();
			await p.evaluate(() =>
				document
					.querySelector("section")
					?.insertAdjacentHTML("afterend", '<div data-error="true"></div>'),
			);
			await p.waitForTimeout(400);
			expect((await row(ui, site))?.prompts).toBeFalsy();
			await p.evaluate(() => document.querySelector("[data-error]")?.remove());
			await editor.press("Enter");
			await stream(p);
			await expect.poll(async () => (await row(ui, site))?.completions).toBe(1);
			expect((await row(ui, site))?.visibleTokens).toBeNull();
			expect((await row(ui, site))?.models).toHaveLength(1);
			await p.evaluate(() => {
				const log = document.querySelector("section");
				if (log) log.replaceWith(log.cloneNode(true));
				history.pushState({}, "", "/synthetic2");
			});
			await p.reload();
			await p.waitForTimeout(400);
			expect((await row(ui, site))?.prompts).toBe(1);
			await ui.goto(`${base}/options.html`);
			await ui.getByLabel(/Estimate visible/).click();
			await expect(ui.getByLabel(/Estimate visible/)).toBeChecked();
			await ui.getByLabel(/Show miniature/).click();
			await expect(ui.getByLabel(/Show miniature/)).toBeChecked();
			await p.bringToFront();
			const pet = p.locator('body > div[style*="2147483000"]');
			await expect(pet).toHaveCount(1);
			await p.mouse.move(48, 682);
			await p.mouse.down();
			await p.mouse.move(260, 500, { steps: 5 });
			await p.mouse.up();
			await expect(pet).toHaveCSS("left", "228px");
			await expect(pet).toHaveCSS("top", "468px");
			await p.getByText("Send", { exact: true }).click();
			await stream(p);
			await expect.poll(async () => (await row(ui, site))?.prompts).toBe(2);
			await expect.poll(async () => (await row(ui, site))?.completions).toBe(2);
			expect((await row(ui, site))?.visibleTokens).toBeGreaterThan(0);
			if (site === "Gemini")
				await p.screenshot({
					path: join(test.info().outputDir, "Companion.png"),
					clip: { x: 130, y: 280, width: 360, height: 330 },
				});
			await p.getByText("Edit", { exact: true }).click();
			await p.getByText("Save", { exact: true }).click();
			await stream(p, "edit");
			await expect.poll(async () => (await row(ui, site))?.edits).toBe(1);
			await p.getByText("Retry", { exact: true }).click();
			await stream(p, "retry");
			await expect
				.poll(async () => (await row(ui, site))?.regenerations)
				.toBe(1);
			await expect.poll(async () => (await row(ui, site))?.completions).toBe(4);
			if (site === "Gemini") {
				await expect
					.poll(async () => (await row(ui, site))?.activeSeconds, {
						timeout: 11000,
					})
					.toBeGreaterThan(0);
				const out = test.info().outputDir;
				{
					await ui.bringToFront();
					await ui.screenshot({
						path: join(out, "Settings.png"),
						fullPage: true,
					});
					const popup = await ctx.newPage();
					await popup.setViewportSize({ width: 392, height: 630 });
					await popup.goto(`${base}/popup.html`);
					await expect(popup.locator(".score")).toHaveText("2");
					await popup.evaluate(() => document.fonts.ready);
					await popup
						.locator("main")
						.screenshot({ path: join(out, "Popup.png") });
					await popup.close();
				}
			}
			await ui.getByLabel(`Pause ${site}`).click();
			await expect(ui.getByLabel(`Resume ${site}`)).toBeVisible();
			await editor.press("Enter");
			await stream(p);
			expect((await row(ui, site))?.prompts).toBe(2);
			await expect(pet).toHaveCount(0);
			await ui.getByLabel(`Resume ${site}`).click();
			await expect(ui.getByLabel(`Pause ${site}`)).toBeVisible();
			await ui.locator(".status").click();
			await expect(ui.locator(".status")).toContainText("Resume");
			await expect
				.poll(() =>
					ui.evaluate(() => chrome.scripting.getRegisteredContentScripts()),
				)
				.toEqual([]);
			await ui.locator(".status").click();
			await expect
				.poll(
					async () =>
						(
							await ui.evaluate(() =>
								chrome.scripting.getRegisteredContentScripts(),
							)
						).length,
				)
				.toBe(1);
			await p.evaluate(() =>
				document.querySelector("textarea,[contenteditable]")?.remove(),
			);
			await expect(ui.getByText("Degraded", { exact: true })).toBeVisible();
			const stored = JSON.stringify(
				await ui.evaluate(() => chrome.storage.local.get(null)),
			);
			expect(stored).not.toMatch(/PRIVATE|synthetic|https:|\.com|claude\.ai/);
			const download = ui.waitForEvent("download");
			await ui.getByText("↓ Export JSON").click();
			const path = await (await download).path();
			expect(
				browserSnapshot.parse(JSON.parse(readFileSync(path, "utf8"))).days[0]
					.prompts,
			).toBe(2);
			const hq = await ctx.newPage();
			await hq.goto("http://127.0.0.1:3489/dashboard");
			await hq.locator("input[type=file]").setInputFiles(path);
			await expect(
				hq.getByText("The Dependency", { exact: true }),
			).toBeVisible();
			const out = test.info().outputDir;
			if (site === "Gemini") {
				for (const width of [1280, 360]) {
					await hq.setViewportSize({ width, height: 900 });
					await hq.bringToFront();
					await hq.evaluate(() => document.fonts.ready);
					await hq.setViewportSize({
						width,
						height: await hq.evaluate(
							() => document.documentElement.scrollHeight,
						),
					});
					await hq.screenshot({
						path: join(out, width === 360 ? "Mobile.png" : "Headquarters.png"),
						fullPage: true,
					});
				}
			}
			await ui.getByLabel(`Revoke ${site}`).click();
			await expect(ui.getByLabel(`Allow ${site}`)).toBeVisible();
			await expect
				.poll(() =>
					ui.evaluate(() => chrome.scripting.getRegisteredContentScripts()),
				)
				.toEqual([]);
		} finally {
			await ctx.close();
			rmSync(dir, { recursive: true, force: true });
		}
	});
test("two tabs, worker termination, persistent restart and full reset", async () => {
	const dir = pregrant(),
		profile = temp();
	let { ctx, ui } = await launch(dir, profile);
	try {
		await ui.getByLabel("Allow ChatGPT").click();
		await expect(ui.getByLabel("Pause ChatGPT")).toBeVisible();
		const pages = await Promise.all([
			visit(ctx, "ChatGPT"),
			visit(ctx, "ChatGPT"),
		]);
		await Promise.all(
			pages.map(async (p) => {
				await p.getByText("Send", { exact: true }).click();
				await stream(p);
			}),
		);
		await expect
			.poll(async () => (await row(ui, "ChatGPT"))?.completions)
			.toBe(2);
		const session = await ctx.newCDPSession(ui);
		await session.send("ServiceWorker.enable");
		await session.send("ServiceWorker.stopAllWorkers");
		await pages[0].waitForTimeout(500);
		await pages[0].getByText("Send", { exact: true }).click();
		await stream(pages[0]);
		await expect.poll(async () => (await row(ui, "ChatGPT"))?.prompts).toBe(3);
		await ctx.close();
		const next = await launch(dir, profile);
		ctx = next.ctx;
		ui = next.ui;
		await expect(ui.locator(".score")).toHaveText("3");
		const p = await visit(ctx, "ChatGPT");
		await p.waitForTimeout(300);
		expect((await row(ui, "ChatGPT"))?.prompts).toBe(3);
		await ui.goto(`${next.base}/options.html`);
		ui.once("dialog", (d) => d.accept());
		await ui.getByText("Erase extension data").click();
		await expect(ui.getByLabel("Allow ChatGPT")).toBeVisible();
		await expect.poll(async () => row(ui, "ChatGPT")).toBeUndefined();
		await expect
			.poll(() =>
				ui.evaluate(() => chrome.scripting.getRegisteredContentScripts()),
			)
			.toEqual([]);
	} finally {
		await ctx.close();
		rmSync(dir, { recursive: true, force: true });
		rmSync(profile, { recursive: true, force: true });
	}
});
test("popup and companion play all thirteen manifest states", async () => {
	const dir = pregrant();
	const { ctx, ui, base } = await launch(dir, "");
	try {
		await ui.getByLabel("Allow ChatGPT").click();
		await expect(ui.getByLabel("Pause ChatGPT")).toBeVisible();
		const names = Object.keys(
			JSON.parse(readFileSync("assets/pixel-art/manifest.json", "utf8"))
				.state_mappings,
		);
		expect(names).toHaveLength(13);
		for (const name of names) {
			await ui.getByLabel("Next Mochi pose").click();
			const canvas = ui.locator("canvas");
			await expect(canvas).toHaveAttribute("data-pose", name);
			await expect
				.poll(() =>
					canvas.evaluate((c: HTMLCanvasElement) =>
						Array.from(
							c.getContext("2d")?.getImageData(0, 0, c.width, c.height).data ??
								[],
						).some((v) => v > 0),
					),
				)
				.toBe(true);
			await ui
				.locator(".dialog")
				.screenshot({ path: test.info().outputPath(`popup-${name}.png`) });
		}
		await ui.goto(`${base}/options.html`);
		await ui.getByLabel(/Show miniature/).click();
		await expect(ui.getByLabel(/Show miniature/)).toBeChecked();
		const p = await visit(ctx, "ChatGPT");
		const host = p.locator('body > div[style*="2147483000"]');
		for (const name of names) {
			await p.mouse.click(66, 682);
			await expect(host).toHaveAttribute("data-pose", name);
			await p.waitForTimeout(100);
			await p.screenshot({
				path: test.info().outputPath(`pet-${name}.png`),
				clip: { x: 0, y: 580, width: 170, height: 150 },
			});
		}
	} finally {
		await ctx.close();
		rmSync(dir, { recursive: true, force: true });
	}
});
