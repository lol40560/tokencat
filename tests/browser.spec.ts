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
	await page.goto("/dashboard");
	await expect(page.getByText("No save data")).toBeVisible();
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
	await expect(page.getByText(/Celebrating/)).toBeVisible();
	await page.reload();
	await expect(page.locator(".metrics")).toContainText("1,237");
	const download = page.waitForEvent("download");
	await page.getByRole("button", { name: "Export" }).click();
	expect((await download).suggestedFilename()).toBe("usage.local.json");
	await page.goto("/settings");
	await page.getByLabel("Humor").selectOption("Off");
	page.once("dialog", (d) => d.accept());
	await page.getByText("Clear local data").click();
	await expect(page.getByText("No save data")).toBeVisible();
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
		await expect(page.getByText(/SYNTHETIC DEMO/)).toBeVisible();
		await page.getByRole("button", { name: "30 days" }).click();
		await expect(page.locator(".chart div")).toHaveCount(30);
		await page.getByRole("button", { name: "Pet the cat" }).click();
		await expect(page.getByText(/Celebrating/)).toBeVisible();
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
	await page.getByRole("button", { name: "Coding" }).click();
	await expect(page.locator("canvas")).toHaveAttribute("aria-label", /Coding/);
	await page
		.locator("input[type=file]")
		.first()
		.setInputFiles("apps/web/public/dev/cat.png");
	const canvas = () =>
		page
			.locator("canvas")
			.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
	await page.waitForTimeout(150);
	const before = await canvas();
	await page.waitForTimeout(300);
	expect(await canvas()).toBe(before);
	await page.getByLabel(/Frame/).press("End");
	await expect(page.getByLabel("Pause")).toBeChecked();
	await page.goto("/environment");
	await page.getByRole("button", { name: "Water details" }).click();
	await expect(page.getByText(/Drinking/)).toBeVisible();
	await context.setOffline(true);
	await expect(page.getByText(/Offline · local/)).toBeVisible();
	await context.setOffline(false);
});
test("room advances only while visible and responds to the window", async ({
	page,
}) => {
	await page.setViewportSize({ width: 800, height: 500 });
	await page.goto("/dashboard?demo");
	const room = page.locator("canvas");
	const pixels = () =>
		room.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
	await page.getByRole("button", { name: "Window rain" }).click();
	const start = await pixels();
	await expect.poll(pixels).not.toBe(start);
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(200);
	const frozen = await pixels();
	await page.waitForTimeout(250);
	expect(await pixels()).toBe(frozen);
	await room.scrollIntoViewIfNeeded();
	await expect.poll(pixels).not.toBe(frozen);
});
test("browser retention applies only to local snapshots", async ({ page }) => {
	await page.goto("/settings");
	page.once("dialog", (d) => d.accept());
	await page.getByLabel("Browser retention").selectOption("30");
	await page.goto("/dashboard");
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
	await page.goto("/dashboard?demo");
	await expect(page.locator(".metrics")).toBeVisible();
});
