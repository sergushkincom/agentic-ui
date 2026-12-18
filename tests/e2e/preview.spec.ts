import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("expanded preview", () => {
  test("opens from the page, traps focus, and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/components/run-graph", { waitUntil: "domcontentloaded" });

    const expand = page.getByRole("button", { name: "Expand preview" });
    await expand.click();

    const dialog = page.getByRole("dialog", { name: "RunGraph" });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/view=full/);
    await expect(page.getByRole("banner")).toBeHidden();
    await expect(dialog).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(page.locator("[role=dialog] :focus")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page).not.toHaveURL(/view=full/);
    await expect(expand).toBeFocused();
    await expect(page.getByRole("banner")).toBeVisible();
  });

  test("opens from ?view=full and from /preview/run-graph", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/components/run-graph?view=full", { waitUntil: "domcontentloaded" });
    const dialog = page.getByRole("dialog", { name: "RunGraph" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Replay" }).click();
    await expect(dialog.getByRole("region", { name: "Run" })).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toHaveCount(0);

    await page.goto("/preview/run-graph", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("banner")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "RunGraph" })).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "Preview width" })).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "Preview theme" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Run" })).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    expect(blocking).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/components\/run-graph$/);
  });

  test("narrows to 375px and themes only the preview", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
    await page.goto("/components/run-graph", { waitUntil: "domcontentloaded" });

    const frame = page.locator("main [data-preview-width]");
    const width = page.getByRole("radiogroup", { name: "Preview width" });
    const theme = page.getByRole("radiogroup", { name: "Preview theme" });
    const siteTheme = page.locator("header select");

    await expect(frame).toHaveAttribute("data-preview-width", "desktop");
    await expect(width.getByRole("radio", { name: "Desktop" })).toBeChecked();
    const desktopWidth = await frame.evaluate((element) => Math.round(element.getBoundingClientRect().width));
    expect(desktopWidth).toBeGreaterThan(375);

    await siteTheme.selectOption("dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(frame).toHaveAttribute("data-theme", "dark");
    await siteTheme.selectOption("light");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(frame).toHaveAttribute("data-theme", "light");

    await width.getByRole("radio", { name: "Desktop" }).focus();
    await page.keyboard.press("ArrowRight");
    const mobile = width.getByRole("radio", { name: /Mobile 375/ });
    await expect(mobile).toBeChecked();
    await expect(mobile).toBeFocused();
    await expect(frame).toHaveAttribute("data-preview-width", "mobile");
    await expect.poll(async () => frame.evaluate((element) => Math.round(element.getBoundingClientRect().width))).toBe(375);
    expect(await frame.evaluate((element) => getComputedStyle(element).transitionDuration)).not.toBe("0s");

    await theme.getByRole("radio", { name: "Light" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(theme.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(frame).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(siteTheme).toHaveValue("light");

    const headerBg = await page.getByRole("banner").evaluate((element) => getComputedStyle(element).backgroundColor);
    const frameBg = await frame.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(frameBg).not.toBe(headerBg);

    await page.getByRole("button", { name: "Expand preview" }).click();
    const dialog = page.getByRole("dialog", { name: "RunGraph" });
    const stage = dialog.locator("[data-preview-width]");
    await expect(stage).toHaveAttribute("data-preview-width", "mobile");
    await expect(stage).toHaveAttribute("data-theme", "dark");
    await expect.poll(async () => stage.evaluate((element) => Math.round(element.getBoundingClientRect().width))).toBe(375);
    await dialog.getByRole("radio", { name: "Light" }).click();
    await expect(stage).toHaveAttribute("data-theme", "light");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("recording route keeps width and theme on the preview", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/preview/run-graph", { waitUntil: "domcontentloaded" });

    await page.getByRole("radio", { name: /Mobile 375/ }).click();
    const frame = page.locator("[data-preview-width]");
    await expect.poll(async () => frame.evaluate((element) => Math.round(element.getBoundingClientRect().width))).toBe(375);
    await page.getByRole("radio", { name: "Dark" }).click();
    await expect(frame).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  });

  test("preview width stays put when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/components/confidence-bar", { waitUntil: "domcontentloaded" });
    const frame = page.locator("main [data-preview-width]");
    expect(await frame.evaluate((element) => getComputedStyle(element).transitionDuration)).toBe("0s");
    await page.getByRole("radio", { name: /Mobile 375/ }).click();
    await expect.poll(async () => frame.evaluate((element) => Math.round(element.getBoundingClientRect().width))).toBe(375);
  });

  test("stays still when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/preview/run-graph", { waitUntil: "domcontentloaded" });
    const animation = await page.locator(".preview-in").evaluate((element) => getComputedStyle(element).animationName);
    expect(animation).toBe("none");
  });
});
