import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrarSinSonido(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar sin sonido" }).click();
}

test("la portada muestra el nombre y el rol", async ({ page }) => {
  await entrarSinSonido(page);
  await expect(page.getByRole("heading", { level: 1, name: "Brayan Carlos" })).toBeVisible();
  await expect(page.getByText("Desarrollador de software").first()).toBeVisible();
});

test("el contenido principal se puede navegar", async ({ page }) => {
  await entrarSinSonido(page);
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

test("con movimiento normal pide elegir el sonido y luego muestra el video", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: "Brayan Carlos" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Entrar con sonido" })).toBeFocused();
  await page.getByRole("button", { name: "Entrar sin sonido" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Activar sonido" })).toHaveAttribute("aria-pressed", "false");
});

test("Escape entra sin sonido", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Entrar con sonido" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Activar sonido" })).toBeVisible();
});

test("con movimiento reducido no hay pantalla de entrada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("no desborda horizontalmente", async ({ page }) => {
  await entrarSinSonido(page);
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(ancho).toBeLessThanOrEqual(0);
});

test("no publica correo ni teléfono", async ({ page }) => {
  await entrarSinSonido(page);
  const texto = await page.locator("body").innerText();
  expect(texto).not.toMatch(/\S+@\S+\.\S+/);
  expect(texto).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
});
