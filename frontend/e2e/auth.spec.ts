import { test, expect } from "@playwright/test";

test("unauthenticated visit to / redirects to /login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
});

test("wrong credentials show error message", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/username/i).fill("wrong");
  await page.getByLabel(/password/i).fill("wrong");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("correct credentials redirect to canvas", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/username/i).fill("user");
  await page.getByLabel(/password/i).fill("password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Navigate")).toBeVisible();
});

test("authenticated visit to /login redirects to /", async ({ page }) => {
  await page.context().addCookies([
    { name: "nav_auth", value: "1", url: "http://localhost:3000" },
  ]);
  await page.goto("/login");
  await expect(page).toHaveURL("/");
});

test("sign out redirects to /login", async ({ page }) => {
  await page.context().addCookies([
    { name: "nav_auth", value: "1", url: "http://localhost:3000" },
  ]);
  await page.goto("/");
  await page.getByRole("button", { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/login/);
});
