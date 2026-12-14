import { test, expect } from "@playwright/test";
test("local import, error recovery, retention, export and clear", async ({
	page,
}) => {
	const outgoing: string[] = [];
	page.on("request", (req) => {
		if (
			req.url().startsWith("http") &&
			!req.url().startsWith("http://127.0.0.1:3489/")
		)
			outgoing.push(req.url());
	});
	await page.goto("/stats");
	await expect(page.getByText("No save data")).toBeVisible();
	await page.getByRole("button", { name: "Open Data Management" }).click();
	const upload = (body: unknown) =>
		page.locator("input[type=file]").setInputFiles({
			name: "usage.json",
			mimeType: "application/json",
			buffer: Buffer.from(JSON.stringify(body)),
		});
	await upload({ prompt: "secret" });
	await expect(page.getByText(/Invalid snapshot/)).toBeVisible();
	const snapshot = {
		version: 1,
		timezone: "UTC",
		days: [
			{
				date: "2026-05-02",
				sessions: 1,
				prompts: 2,
				provider: "Codex",
				models: [
					{
						model: "gpt-5-mini",
						tokens: { input: 1000, cached: 12, output: 237, reasoning: 1 },
					},
				],
			},
		],
	};
	await upload(snapshot);
	await expect(page.locator(".world canvas")).toHaveAttribute(
		"data-clip",
		"cat-celebrating",
	);
	await page.goto("/stats");
	await expect(page.locator(".metrics")).toContainText("1,237");
	const browser = {
		kind: "tokencat.browser",
		version: 1,
		timezone: "UTC",
		days: [
			{
				date: "2026-01-01",
				provider: "Claude",
				prompts: 2,
				edits: null,
				regenerations: null,
				starts: 2,
				completions: 1,
				visibleTokens: 123,
				activeSeconds: 30,
				models: [],
			},
		],
	};
	await page.goto("/settings");
	await page.getByRole("button", { name: "Data", exact: true }).click();
	await upload(browser);
	await expect(page.getByText(/Browser activity imported/)).toBeVisible();
	await upload({
		...browser,
		days: [{ ...browser.days[0], prompt: "private" }],
	});
	await expect(page.getByText(/Invalid snapshot/)).toBeVisible();
	await page.goto("/stats");
	await expect(page.getByText("The Dependency", { exact: true })).toBeVisible();
	for (const width of [360, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await expect(
			page.getByText("Est. visible tokens").locator(".."),
		).toContainText("123");
		await expect(page.locator(".metrics")).toContainText("1,237");
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(width);
	}
	await page.goto("/settings");
	await page.getByRole("button", { name: "Data", exact: true }).click();
	const download = page.waitForEvent("download");
	await page.getByRole("button", { name: "Export agents" }).click();
	expect((await download).suggestedFilename()).toBe("usage.local.json");
	await page.getByRole("button", { name: "General", exact: true }).click();
	await page.getByLabel("Humor").selectOption("Off");
	await page.getByRole("button", { name: "Data", exact: true }).click();
	page.once("dialog", (d) => d.accept());
	await page.getByText("Clear local data").click();
	await page
		.getByRole("navigation", { name: "Game dock" })
		.getByRole("button", { name: "Stats" })
		.click();
	await expect(page.getByText("No save data")).toBeVisible();
	expect(
		await page.evaluate(() => localStorage.getItem("tc:browser")),
	).toBeNull();
	expect(outgoing).toEqual([]);
});
for (const width of [360, 768, 1280])
	test(`layout and keyboard ${width}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto("/");
		await page.keyboard.press("Tab");
		await expect(page.locator(".brand")).toBeFocused();
		await page.getByLabel("Toggle theme").click();
		await expect(page.locator(".game")).toHaveClass(/dark/);
		await page.getByText("Explore demo").click();
		await expect(
			page.getByRole("link", { name: /exit synthetic demo/i }),
		).toBeVisible();
		await page
			.getByRole("navigation", { name: "Game dock" })
			.getByRole("button", { name: "Stats" })
			.click();
		await page.getByRole("button", { name: "30 days" }).click();
		await expect(page.locator(".chart div")).toHaveCount(30);
		await page.keyboard.press("Escape");
		await page.getByRole("button", { name: "Pet the cat" }).click();
		await expect(page.locator(".world canvas")).toHaveAttribute(
			"data-clip",
			"cat-celebrating",
		);
		for (const path of [
			"/dashboard?demo",
			"/dev/sprite-lab",
			"/providers",
			"/environment",
			"/connect",
			"/settings",
			"/stats?demo",
			"/",
		]) {
			await page.goto(path);
			await page.waitForLoadState("load");
			await expect(page.locator(".dark")).toBeVisible();
			expect(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
				path,
			).toBe(true);
		}
	});
test("lab, local PNGs, motion, offline and water interaction", async ({
	page,
	context,
}) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/dev/sprite-lab");
	await page.getByText("Night", { exact: true }).click();
	await page.getByRole("button", { name: "Coding", exact: true }).click();
	await expect(page.locator(".world canvas")).toHaveAttribute(
		"aria-label",
		/Coding/,
	);
	await page
		.locator("input[type=file]")
		.first()
		.setInputFiles("tests/placeholder.png");
	const canvas = () =>
		page
			.locator(".world canvas")
			.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
	await page.waitForTimeout(150);
	const before = await canvas();
	await page.waitForTimeout(300);
	expect(await canvas()).toBe(before);
	await page.getByLabel(/Frame/).press("End");
	await expect(page.getByLabel("Pause")).toBeChecked();
	await page.goto("/environment");
	await page.getByRole("button", { name: "Water details" }).click();
	await expect(page.locator(".world canvas")).toHaveAttribute(
		"data-clip",
		"cat-drinking",
	);
	await context.setOffline(true);
	await expect(page.getByText(/Offline · local/)).toBeVisible();
	await context.setOffline(false);
});
test("room advances only while visible and responds to the window", async ({
	page,
}) => {
	await page.setViewportSize({ width: 800, height: 500 });
	await page.goto("/dashboard");
	const room = page.locator(".world canvas");
	const pixels = () =>
		room.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
	await page.getByRole("button", { name: "Window rain" }).click();
	const start = await pixels();
	await expect.poll(pixels).not.toBe(start);
	await room.evaluate((el) => {
		(el as HTMLElement).style.visibility = "hidden";
		(el as HTMLElement).style.transform = "translateX(-300vw)";
	});
	await page.waitForTimeout(200);
	const frozen = await pixels();
	await page.waitForTimeout(250);
	expect(await pixels()).toBe(frozen);
	await room.evaluate((el) => {
		(el as HTMLElement).style.visibility = "";
		(el as HTMLElement).style.transform = "";
	});
	await expect.poll(pixels).not.toBe(frozen);
});
test("browser retention applies only to local snapshots", async ({ page }) => {
	await page.goto("/settings");
	await page.getByRole("button", { name: "Data", exact: true }).click();
	page.once("dialog", (d) => d.accept());
	await page.getByLabel("Browser retention").selectOption("30");
	await page.locator("input[type=file]").setInputFiles({
		name: "old.json",
		mimeType: "application/json",
		buffer: Buffer.from(
			JSON.stringify({
				version: 1,
				timezone: "UTC",
				days: [
					{
						date: "2000-01-01",
						provider: "Codex",
						prompts: 1,
						sessions: 1,
						models: [],
					},
				],
			}),
		),
	});
	await expect(page.getByText("Imported 0 daily groups.")).toBeVisible();
	await page.goto("/stats?demo");
	await expect(page.locator(".metrics")).toBeVisible();
});
test("consented synthetic CLI scan through to rendered HQ", async ({
	page,
}) => {
	const { mkdtempSync, writeFileSync, readFileSync } = await import("node:fs");
	const { execFileSync } = await import("node:child_process");
	const { tmpdir } = await import("node:os");
	const { join } = await import("node:path");
	const root = mkdtempSync(join(tmpdir(), "tc-flow-")),
		dest = join(root, "snapshot.local.json");
	const timestamp = "2026-01-01T18:00:00Z";
	const rows = [
		{ type: "session_meta", payload: { id: "private-id" } },
		{ type: "turn_context", payload: { model: "gpt-5-mini" } },
		{
			type: "event_msg",
			timestamp,
			payload: { type: "user_message", message: "private-text" },
		},
		{
			type: "event_msg",
			timestamp,
			payload: {
				type: "token_count",
				info: {
					total_token_usage: {
						input_tokens: 2000,
						output_tokens: 345,
						cached_input_tokens: 450,
						reasoning_output_tokens: 50,
					},
				},
			},
		},
	];
	writeFileSync(
		join(root, "sample.jsonl"),
		rows.map((x) => JSON.stringify(x)).join("\n"),
	);
	execFileSync(
		process.execPath,
		[
			"--import",
			"tsx",
			"apps/collector/index.ts",
			"scan",
			"--consent",
			"--codex",
			root,
			"--tz",
			"Asia/Taipei",
			"--file",
			dest,
		],
		{ env: { ...process.env, TOKENCAT_HOME: root } },
	);
	expect(readFileSync(dest, "utf8")).not.toContain("private-");
	await page.goto("/settings");
	await page.getByRole("button", { name: "Data", exact: true }).click();
	await page.locator("input[type=file]").setInputFiles(dest);
	await expect(page.getByText("Imported 1 daily groups.")).toBeVisible();
	await page.goto("/stats");
	await expect(page.locator(".metrics")).toContainText("2,345");
	await expect(
		page.getByText("Through 2026-01-02 · Asia/Taipei"),
	).toBeVisible();
});
import { readFileSync } from "node:fs";
import type { Asset } from "../packages/ui/manifest";
const all: Asset[] = JSON.parse(
	readFileSync("packages/ui/catalog.json", "utf8"),
);
const available = all.filter((a) => a.src);
expect(available).toHaveLength(42);
import { PNG } from "pngjs";
test("production URLs expose the approved PNGs only", async ({
	page,
	request,
}) => {
	for (const a of available) {
		const response = await request.get(a.src);
		expect(response.status()).toBe(200);
		const p = PNG.sync.read(await response.body());
		expect([p.width, p.height]).toEqual([
			a.frame_width * a.frame_count,
			a.frame_height,
		]);
	}
	const blocked = all
		.filter((a) => a.production_status === "legacy")
		.map((a) => `/art/${a.asset_id}.png`);
	for (const url of [
		...blocked,
		"/dev/cat.png",
		"/art/raw/reference/canonical_mascot_reference_original.jpg",
		"/assets/pixel-art/manifest.json",
		"/art/incoming/README.md",
	])
		expect((await request.get(url)).status()).toBe(404);
	const requests: string[] = [];
	page.on("request", (r) => requests.push(new URL(r.url()).pathname));
	await page.goto("/dev/sprite-lab");
	await expect(page.locator("link[rel=icon]").first()).toHaveAttribute(
		"href",
		/mascot_icon.png/,
	);
	await page.getByLabel("Separate body layers").check();
	await page.getByLabel("neck_collar").uncheck();
	await page.getByLabel("neck_charm").uncheck();
	await page.getByRole("button", { name: "Coding", exact: true }).click();
	await expect(page.getByText("Legacy · blocked")).toBeVisible();
	await page.getByRole("button", { name: "headquarters-night" }).click();
	await expect(page.locator(".world canvas")).toHaveAttribute(
		"aria-label",
		/night/,
	);
	await expect
		.poll(() => requests.includes("/art/headquarters-night.png"))
		.toBe(true);
	expect(requests.filter((path) => blocked.includes(path))).toEqual([]);
});
test("inspector previews variable sheets, anchor and manual frames", async ({
	page,
}) => {
	await page.goto("/dev/sprite-lab");
	await page.getByRole("button", { name: "mascot_reference" }).click();
	await page.getByLabel("Pixel grid + anchor").check();
	await page.getByLabel("Pause").check();
	const pixels = () =>
		page
			.locator(".world canvas")
			.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
	await page.waitForTimeout(200);
	const before = await pixels();
	await page.getByLabel(/Frame/).press("End");
	await expect(page.getByLabel(/Frame/)).toHaveValue("3");
	await page.waitForTimeout(150);
	expect(await pixels()).not.toBe(before);
});
test("all canonical animation cells, fixed scale and ground, inspector and HQ", async ({
	page,
}) => {
	const clips = available.filter((a) => a.asset_id.startsWith("cat-"));
	expect(clips).toHaveLength(13);
	await page.setViewportSize({ width: 1360, height: 1060 });
	await page.goto("/dev/sprite-lab");
	const gallery = page.locator(".poses");
	await gallery.scrollIntoViewIfNeeded();
	await expect(gallery.locator("canvas[data-frame]")).toHaveCount(13);
	for (const a of clips) {
		const c = gallery.locator(`canvas[aria-label="${a.asset_id.slice(4)}"]`);
		expect(
			await c.evaluate((el) => {
				const box = el.getBoundingClientRect();
				return [
					box.width,
					box.height,
					el.parentElement?.getBoundingClientRect().bottom === box.bottom,
					getComputedStyle(el).imageRendering,
				];
			}),
		).toEqual([2 * a.frame_width, 2 * a.frame_height, true, "pixelated"]);
	}
	await gallery.screenshot({ path: test.info().outputPath("All-poses.png") });
	await page.getByLabel("Toggle theme").click();
	await gallery.scrollIntoViewIfNeeded();
	await gallery.screenshot({ path: test.info().outputPath("Night-poses.png") });
	await page.goto("/pet");
	await page.getByText("Inspect Mochi").click();
	const c = page.locator(".world canvas");
	for (const a of clips) {
		await page.getByLabel("Mochi animation").selectOption(a.asset_id.slice(4));
		await expect(c).toHaveAttribute("data-clip", a.asset_id);
		await expect(c).toHaveAttribute("data-sprite-scale", "1");
		if (a.loop_behavior === "once") {
			await page.waitForTimeout(980);
			await expect(c).toHaveAttribute("data-frame", String(a.frame_count - 1));
		}
		await c.screenshot({ path: test.info().outputPath(`${a.asset_id}.png`) });
	}
});
test("local-only Hall remains usable and idle blinks occasionally", async ({
	page,
}) => {
	await page.goto("/leaderboard");
	await expect(page.getByText(/Cloud rankings are disabled/)).toBeVisible();
	await page.goto("/profile");
	await expect(page.getByText(/Cloud access is disabled/)).toBeVisible();
	await page.goto("/pet");
	await page.getByText("Inspect Mochi").click();
	await page.getByLabel("Mochi animation").selectOption("idle");
	const c = page.locator(".world canvas");
	await expect(c).toHaveAttribute("data-clip", "cat-idle");
	await expect
		.poll(() => c.getAttribute("data-clip"), {
			intervals: [100],
			timeout: 18000,
		})
		.toBe("cat-blink");
	await expect(c).toHaveAttribute("data-clip", "cat-idle");
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.getByLabel("Mochi animation").selectOption("celebrating");
	await page.waitForTimeout(850);
	await expect(c).toHaveAttribute("data-frame", "0");
});

test("reports separate hypotheses and opt-in local PNGs at mobile width", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 900 });
	const requests: string[] = [];
	page.on("request", (req) => {
		if (req.method() === "POST") requests.push(req.url());
	});
	await page.goto("/environment");
	await page.getByRole("button", { name: "What If Simulator" }).click();
	await page.getByRole("combobox", { name: "Reference" }).selectOption("0");
	await page.getByLabel("Scenario period").selectOption("30");
	await expect(
		page.getByText(/Hypothetical · not personal usage/),
	).toBeVisible();
	await expect(page.getByText(/not an expected total/)).toBeVisible();
	for (const story of [false, true]) {
		if (story) {
			await page.goto("/wrapped?demo");
			await page.getByRole("link", { name: /exit synthetic demo/i }).waitFor();
			await page.getByRole("button", { name: "Yearly" }).click();
			await expect(page.getByLabel(/Include my public/)).toHaveCount(0);
			await page.getByLabel("Image size").first().selectOption("story");
		}
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(360);
		const button = page.getByRole("button", { name: "Save PNG" }).first();
		await expect(button).toBeDisabled();
		await page
			.getByLabel(/Export this summary/)
			.first()
			.check();
		const pending = page.waitForEvent("download");
		await button.click();
		const png = PNG.sync.read(readFileSync(await (await pending).path()));
		expect([png.width, png.height]).toEqual(story ? [1080, 1920] : [1600, 900]);
		await expect(button).toBeDisabled();
	}
	expect(requests).toEqual([]);
});
test("disclosure is off by default and card consent resets with data", async ({
	page,
}) => {
	const res = await page.goto("/development");
	expect(res?.headers()["referrer-policy"]).toBe("no-referrer");
	expect(res?.headers()["x-powered-by"]).toBeUndefined();
	await expect(page.getByText("Not measured", { exact: true })).toHaveCount(2);
	await page.goto("/wrapped");
	await page
		.getByLabel(/Export this summary/)
		.first()
		.check();
	await page.getByLabel(/Include my public/).check();
	await expect(
		page.getByRole("button", { name: "Save PNG" }).first(),
	).toBeDisabled();
	await page.getByRole("button", { name: "Weekly" }).click();
	await expect(page.getByLabel(/Include my public/)).not.toBeChecked();
});
