import { expect, test } from "@playwright/test";

test("la portada muestra el nombre y el rol", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Brayan Carlos" })).toBeVisible();
  await expect(page.getByText("Desarrollador de software").first()).toBeVisible();
});

test("el contenido principal se puede navegar", async ({ page }) => {
  await page.goto("/");
  for (const titulo of ["Sobre mí", "Tecnologías", "IA agéntica", "Proyectos", "Experiencia", "Hackatones", "Formación", "Contacto"]) {
    await expect(page.getByRole("heading", { level: 2, name: titulo })).toBeAttached();
  }
  await expect(page.getByRole("link", { name: /GitHub/ }).first()).toHaveAttribute("href", /github\.com/);
  await expect(page.getByRole("link", { name: /LinkedIn/ }).first()).toHaveAttribute("href", /linkedin\.com/);
});

test("con movimiento reducido muestra la imagen y no el video", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("img", { name: /terno negro/ })).toBeVisible();
  await expect(page.locator("video")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /sonido/i })).toHaveCount(0);
});

test("con movimiento normal hay video y el sonido empieza apagado", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("video")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Activar sonido" })).toHaveAttribute("aria-pressed", "false");
});

test("no desborda horizontalmente", async ({ page }) => {
  await page.goto("/");
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(ancho).toBeLessThanOrEqual(0);
});

test("no publica correo ni teléfono", async ({ page }) => {
  await page.goto("/");
  const texto = await page.locator("body").innerText();
  expect(texto).not.toMatch(/\S+@\S+\.\S+/);
  expect(texto).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
});
