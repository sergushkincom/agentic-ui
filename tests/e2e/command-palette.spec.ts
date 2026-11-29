import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("searches a component and opens its docs page", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const trigger = page.getByRole("button", { name: "Search ⌘K" });
  await expect(trigger).toBeVisible();

  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Control+K");
  await expect(dialog).toBeVisible();
  const field = dialog.getByRole("combobox", { name: "Search components" });
  await expect(field).toBeFocused();
  await field.fill("token by token");
  await expect(dialog.getByRole("option", { name: /^StreamingText/ })).toBeVisible();
  await expect(dialog.locator("[data-slot=command-empty]")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/components\/streaming-text$/);
  await expect(page.getByRole("heading", { level: 1, name: "StreamingText" })).toBeVisible();

  await page.keyboard.press("Meta+K");
  await expect(dialog).toBeVisible();
  await field.fill("ConfidenceBar");
  await dialog.getByRole("option", { name: /^ConfidenceBar/ }).click();
  await expect(page).toHaveURL(/\/components\/confidence-bar$/);
  await expect(page.getByRole("heading", { level: 1, name: "ConfidenceBar" })).toBeVisible();
});

test("the open command palette has no serious or critical axe violations", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Search ⌘K" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await expect(dialog).toBeVisible();

  const results = await new AxeBuilder({ page }).include('[role="dialog"]').analyze();
  const blocking = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
});
