import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.context().addCookies([
    { name: "nav_auth", value: "1", url: "http://localhost:3000" },
  ]);
});

test("canvas page loads with correct structure", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Navigate")).toBeVisible();
  await expect(page.getByText(/connectors/i)).toBeVisible();
  await expect(page.getByLabel("Start node")).toBeVisible();
  await expect(page.getByLabel("File Read node")).toBeVisible();
  await expect(page.getByLabel("End node")).toBeVisible();
});

test("Run Pipeline button is disabled with empty canvas", async ({ page }) => {
  await page.goto("/");
  const runBtn = page.getByRole("button", { name: /run pipeline/i });
  await expect(runBtn).toBeDisabled();
});

test("theme toggle switches theme", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /toggle theme/i }).click();
  const theme = await page.evaluate(
    () => document.documentElement.dataset.theme
  );
  expect(theme).toBe("light");
});
