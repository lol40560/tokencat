import { expect, test } from "@playwright/test";
import { destinations } from "../apps/web/app/destinations";

const labels = [
	"World",
	"Stats",
	"Water",
	"Arena",
	"Inventory",
	"Player",
	"Settings",
];
for (const [width, height] of [
	[1920, 1080],
	[1440, 900],
	[1280, 720],
	[768, 1024],
	[390, 844],
	[360, 800],
]) {
	test(`game viewport ${width}×${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await page.goto("/dashboard?demo");
		const room = page.locator(".world canvas");
		await expect(room).toHaveAttribute("data-clip", /cat-/);
		const bounds = await room.boundingBox();
		const dock = page.getByRole("navigation", { name: "Game dock" });
		const hud = page.locator(".game-hud");
		await expect(dock.getByRole("button")).toHaveCount(7);
		await expect(page.getByRole("dialog")).toHaveCount(0);
		await expect(page.locator(".metrics")).toHaveCount(0);
		await room.evaluate((el) => {
			el.setAttribute("data-instance", "original");
		});
		const hudBox = await hud.boundingBox();
		const dockBox = await dock.boundingBox();
		const safeCenterY =
			((hudBox?.y ?? 0) + (hudBox?.height ?? 0) + (dockBox?.y ?? height)) / 2;

		for (const label of labels) {
			const button = dock.getByRole("button", { name: label, exact: true });
			await button.click();
			await expect(button).toHaveAttribute("aria-expanded", "true");
			const dialog = page.getByRole("dialog");
			await expect(dialog).toHaveCount(1);
			await expect(dialog).toHaveCSS("opacity", "1");
			await expect(dialog).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");

			const position = await page
				.locator(".game-window-position")
				.boundingBox();
			const winBox = await dialog.boundingBox();
			expect((position?.x ?? 0) + (position?.width ?? 0) / 2).toBeCloseTo(
				width / 2,
				0,
			);
			expect((winBox?.x ?? 0) + (winBox?.width ?? 0) / 2).toBeCloseTo(
				width / 2,
				0,
			);
			expect(
				Math.abs(
					(position?.y ?? 0) + (position?.height ?? 0) / 2 - safeCenterY,
				),
			).toBeLessThanOrEqual(4);
			expect(
				Math.abs((winBox?.y ?? 0) + (winBox?.height ?? 0) / 2 - safeCenterY),
			).toBeLessThanOrEqual(4);
			expect(winBox?.y ?? 0).toBeGreaterThanOrEqual(
				(hudBox?.y ?? 0) + (hudBox?.height ?? 0),
			);
			expect((winBox?.y ?? 0) + (winBox?.height ?? 0)).toBeLessThanOrEqual(
				dockBox?.y ?? height,
			);

			await expect(dialog.getByRole("heading", { level: 1 })).toBeFocused();
			expect(await room.boundingBox()).toEqual(bounds);
			expect(
				await page.evaluate(() => [
					scrollX,
					scrollY,
					document.documentElement.scrollWidth,
					document.documentElement.scrollHeight,
				]),
			).toEqual([0, 0, width, height]);
		}
		await expect(room).toHaveAttribute("data-instance", "original");
		const frame = await room.getAttribute("data-frame");
		await expect.poll(() => room.getAttribute("data-frame")).not.toBe(frame);
		await page.keyboard.press("Escape");
		await expect(page.getByRole("dialog")).toHaveCount(0);
		await expect(dock.getByRole("button", { name: "Settings" })).toBeFocused();
		await dock.getByRole("button", { name: "Stats" }).press("Enter");
		await page.getByRole("button", { name: "Expand window" }).click();
		await expect(
			page.getByRole("button", { name: "Restore window size" }),
		).toBeVisible();
		await dock.getByRole("button", { name: "Stats" }).click();
		await expect(page.getByRole("dialog")).toHaveCount(0);
	});
}

test("destinations change the canvas scene in place and persist", async ({
	page,
}) => {
	await page.goto("/dashboard?demo");
	const dock = page.getByRole("navigation", { name: "Game dock" });
	const room = page.locator(".world canvas");
	await room.evaluate((el) => el.setAttribute("data-instance", "original"));
	for (const d of destinations) {
		await dock.getByRole("button", { name: "World" }).click();
		await page
			.getByRole("button", { name: new RegExp(d.name.replace("'", ".")) })
			.click();
		await expect(room).toHaveAttribute(
			"data-environment",
			d.id === "hq" ? /^headquarters-/ : d.asset,
		);
		await expect(room).toHaveAttribute("data-instance", "original");
	}
	await page.reload();
	await expect(room).toHaveAttribute(
		"data-environment",
		"env-achievement-museum",
	);
});

test("Analytics Mode persists and deep links retain the same reports", async ({
	page,
}) => {
	await page.goto("/dashboard?demo");
	await page.getByRole("button", { name: "Settings", exact: true }).click();
	await page.getByRole("button", { name: "Analytics Mode" }).click();
	await expect(
		page.getByRole("navigation", { name: "Analytics" }),
	).toBeVisible();
	await expect(page.locator(".metrics")).toBeVisible();
	await page.reload();
	await expect(page.locator(".metrics")).toBeVisible();
	await page.goto("/environment?demo");
	await expect(
		page.getByRole("button", { name: "What If Simulator" }),
	).toBeVisible();
	await page.getByRole("button", { name: "Game Mode", exact: true }).click();
	await expect(
		page.getByRole("navigation", { name: "Game dock" }),
	).toBeVisible();
	await expect(page.locator(".metrics")).toHaveCount(0);
});

test("reduced motion opens and closes at rest without losing focus", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/dashboard");
	const dock = page.getByRole("navigation", { name: "Game dock" });
	await dock.getByRole("button", { name: "Stats" }).click();
	await expect(page.getByRole("dialog")).toHaveCSS(
		"transform",
		"matrix(1, 0, 0, 1, 0, 0)",
	);
	await page.getByRole("button", { name: "Close window" }).click();
	await expect(page.getByRole("dialog")).toHaveCount(0);
	await expect(dock.getByRole("button", { name: "Stats" })).toBeFocused();
});

test("interrupts a spring and restores the latest dock button after Escape", async ({
	page,
}) => {
	await page.goto("/dashboard");
	const dock = page.getByRole("navigation", { name: "Game dock" });
	const world = dock.getByRole("button", { name: "World" });
	await world.focus();
	await world.press("ArrowRight");
	const stats = dock.getByRole("button", { name: "Stats" });
	await expect(stats).toBeFocused();
	await stats.press("Enter");
	await page
		.getByRole("button", { name: "Close window" })
		.evaluate((el) => (el as HTMLButtonElement).click());
	const water = dock.getByRole("button", { name: "Water" });
	await water.evaluate((el) => (el as HTMLButtonElement).click());
	const dialog = page.getByRole("dialog");
	await expect(dialog).toHaveAccessibleName("The Last Drop");
	await expect(dialog).toHaveCSS("opacity", "1");
	await expect(dialog).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
	await page.evaluate(() =>
		(document.activeElement as HTMLElement | null)?.blur(),
	);
	await page.keyboard.press("Escape");
	await expect(page.locator(".game-window")).toHaveCount(0);
	await expect(water).toBeFocused();
});

test("quiet HUD, pet feedback and inventory preview distinguish actual ownership", async ({
	page,
}) => {
	await page.goto("/dashboard?demo");
	const demo = page.getByRole("link", { name: /exit synthetic demo/i });
	await expect(demo).toHaveCount(1);
	await expect(page.getByText("Save loaded")).toHaveCount(0);
	await page.getByRole("button", { name: "Pet the cat" }).click();
	await expect(page.locator(".world canvas")).toHaveAttribute(
		"data-petting",
		"true",
	);
	await expect(page.getByText("Prrr.")).toBeVisible();
	const dock = page.getByRole("navigation", { name: "Game dock" });
	await dock.getByRole("button", { name: "Inventory" }).click();
	const slots = page.getByRole("dialog");
	await slots
		.getByRole("button", { name: "independent thought · Preview" })
		.click();
	await expect(
		slots.getByRole("region", { name: "Item details" }),
	).toContainText("Preview");
	await expect(slots.getByText("Unlocked", { exact: true })).toHaveCount(0);
	await expect(demo).toHaveCount(1);
	await dock.getByRole("button", { name: "Stats" }).click();
	await expect(page.getByRole("dialog")).toHaveAccessibleName(
		"The Damage Report",
	);
});

test("window tabs cover Stats, Water, Settings, and empty-state Data handoff", async ({
	page,
}) => {
	await page.goto("/dashboard");
	const dock = page.getByRole("navigation", { name: "Game dock" });
	await dock.getByRole("button", { name: "Stats" }).click();
	await expect(page.getByText("No save data")).toBeVisible();
	await page.getByRole("button", { name: "Open Data Management" }).click();
	await expect(page.getByRole("dialog")).toHaveAccessibleName("Settings");
	await expect(
		page.getByRole("button", { name: "↑ Import JSON" }),
	).toBeVisible();
	for (const tab of [
		"General",
		"Tracking",
		"Sync",
		"Data",
		"Privacy",
		"Advanced",
	]) {
		await page.getByRole("button", { name: tab, exact: true }).click();
	}
	await expect(page.getByText("Local Diagnostics")).toBeVisible();

	await page.goto("/dashboard?demo");
	await dock.getByRole("button", { name: "Stats" }).click();
	for (const tab of ["Overview", "Activity", "Models", "Wrapped"]) {
		await page.getByRole("button", { name: tab, exact: true }).click();
	}
	await expect(page.getByRole("button", { name: "Save PNG" })).toBeVisible();
});
