import { expect, test } from "@playwright/test";

test("la portada muestra el nombre y el rol sin depender del 3D", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Brayan Carlos" })).toBeVisible();
  await expect(page.getByText("Desarrollador de software")).toBeVisible();
});

test("funciona con movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("no desborda horizontalmente", async ({ page }) => {
  await page.goto("/");
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(ancho).toBeLessThanOrEqual(0);
});
