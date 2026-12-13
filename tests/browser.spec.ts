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
		page
			.locator("input[type=file]")
			.setInputFiles({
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
