import { test, expect, type Page } from "@playwright/test";

// keyboard mode avoids the camera permission prompt
async function startWithKey(page: Page) {
  await page.goto("/");
  await page.getByPlaceholder("Enter your API key").fill("test-api-key");
  const start = page.getByRole("button", { name: "Start", exact: true }).last();
  await expect(start).toBeEnabled();
  await start.click();
}

test.describe("Mail Scanner App", () => {
  test("should show API key modal on load", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Enter API Key")).toBeVisible();
    await expect(page.getByPlaceholder("Enter your API key")).toBeVisible();
  });

  test("should allow entering API key", async ({ page }) => {
    await startWithKey(page);
    await expect(page.getByText("Enter API Key")).not.toBeVisible();
  });

  test("should display main UI elements after API key entry", async ({ page }) => {
    await startWithKey(page);
    await expect(page.getByText("--")).toBeVisible();
    await expect(page.getByText("Ready to scan")).toBeVisible();
    await expect(page.getByText("Scan History")).toBeVisible();
    await expect(page.getByRole("button", { name: "Change API Key" })).toBeVisible();
  });

  test("should show proper layout on mobile", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile-only test");
    await startWithKey(page);
    expect(page.viewportSize()?.width).toBeLessThan(500);
    await expect(page.getByText("--")).toBeVisible();
    await expect(page.getByText("Scan History")).toBeVisible();
  });

  test("should change API key", async ({ page }) => {
    await startWithKey(page);
    await page.getByRole("button", { name: "Change API Key" }).click();
    await expect(page.getByText("Enter API Key")).toBeVisible();
  });

  test("should import API key from URL hash", async ({ page }) => {
    await page.goto("/#th_api_live_test");
    await expect(page.getByText("Enter API Key")).not.toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });
});
