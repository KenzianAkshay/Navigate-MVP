import { test, expect } from "@playwright/test";

const SIMPLE_PIPELINE = {
  nodes: [
    { id: "n1", type: "start", position: { x: 100, y: 100 }, data: {} },
    { id: "n2", type: "end", position: { x: 300, y: 100 }, data: {} },
  ],
  edges: [{ id: "e1", source: "n1", target: "n2" }],
};

const PIPELINE_WITH_FILE = {
  nodes: [
    { id: "n1", type: "start", position: { x: 100, y: 100 }, data: {} },
    {
      id: "n2",
      type: "fileRead",
      position: { x: 250, y: 100 },
      data: { fileName: "sample.txt", content: "Hello from Navigate!" },
    },
    { id: "n3", type: "end", position: { x: 400, y: 100 }, data: {} },
  ],
  edges: [
    { id: "e1", source: "n1", target: "n2" },
    { id: "e2", source: "n2", target: "n3" },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.context().addCookies([
    { name: "nav_auth", value: "1", url: "http://localhost:3000" },
  ]);
});

async function savePipelineViaApi(page: import("@playwright/test").Page, pipeline: unknown) {
  await page.evaluate(async (p) => {
    await fetch("/api/pipeline", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
  }, pipeline);
}

test("pipeline persists across page refresh", async ({ page }) => {
  await page.goto("/");
  await savePipelineViaApi(page, SIMPLE_PIPELINE);
  await page.reload();
  await page.waitForSelector(".react-flow__node");
  expect(await page.locator(".react-flow__node").count()).toBe(2);
});

test("run pipeline shows results panel with file content", async ({ page }) => {
  await page.goto("/");
  await savePipelineViaApi(page, PIPELINE_WITH_FILE);
  await page.reload();
  await page.waitForSelector(".react-flow__node");

  const runBtn = page.getByRole("button", { name: /run pipeline/i });
  await expect(runBtn).toBeEnabled();
  await runBtn.click();

  await expect(page.getByText("Run Results")).toBeVisible();
  await expect(page.getByText("sample.txt")).toBeVisible();
  await expect(page.getByText("Hello from Navigate!")).toBeVisible();
  await expect(page.getByText("Pipeline completed")).toBeVisible();
});

test("closing results panel hides it", async ({ page }) => {
  await page.goto("/");
  await savePipelineViaApi(page, SIMPLE_PIPELINE);
  await page.reload();
  await page.waitForSelector(".react-flow__node");

  await page.getByRole("button", { name: /run pipeline/i }).click();
  await expect(page.getByText("Run Results")).toBeVisible();

  await page.getByRole("button", { name: /close results/i }).click();
  await expect(page.getByText("Run Results")).not.toBeVisible();
});

test("run button disabled on empty canvas", async ({ page }) => {
  await page.goto("/");
  await savePipelineViaApi(page, { nodes: [], edges: [] });
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("button", { name: /run pipeline/i })
  ).toBeDisabled();
});

test("theme toggle and sign out still work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /toggle theme/i }).click();
  expect(
    await page.evaluate(() => document.documentElement.dataset.theme)
  ).toBe("light");

  await page.getByRole("button", { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/login/);
});
