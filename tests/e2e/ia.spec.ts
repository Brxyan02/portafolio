import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("las pestañas de IA agéntica cambian el panel y marcan aria-selected", async ({ page }) => {
  await entrar(page);
  const seccion = page.locator("#ia");
  await seccion.scrollIntoViewIfNeeded();
  const pestanas = seccion.getByRole("tab");
  const panel = seccion.getByRole("tabpanel");
  await expect(pestanas.first()).toHaveAttribute("aria-selected", "true");
  await expect(panel.getByRole("heading", { level: 3 })).toHaveText("De escribir código a dirigir agentes");
  await pestanas.nth(2).click();
  await expect(pestanas.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(pestanas.first()).toHaveAttribute("aria-selected", "false");
  await expect(panel.getByRole("heading", { level: 3 })).toHaveText("Cómo reduzco los errores");
  await expect(panel).toHaveAttribute("aria-labelledby", "pestana-ia-2");
  await page.keyboard.press("ArrowDown");
  await expect(pestanas.nth(3)).toHaveAttribute("aria-selected", "true");
  await expect(pestanas.nth(3)).toBeFocused();
  await page.keyboard.press("1");
  await expect(pestanas.first()).toHaveAttribute("aria-selected", "true");
});

test("el texto largo queda dentro de Leer más, cerrado por defecto", async ({ page }) => {
  await entrar(page);
  const panel = page.locator("#ia").getByRole("tabpanel");
  await panel.scrollIntoViewIfNeeded();
  const detalles = panel.locator("details");
  await expect(detalles).not.toHaveAttribute("open", "");
  await expect(panel.getByText("Antes programaba escribiendo cada línea a mano")).toBeHidden();
  await detalles.getByText("Leer más").click();
  await expect(panel.getByText("Antes programaba escribiendo cada línea a mano")).toBeVisible();
});

test("la escena 3D resalta las partes del concepto elegido", async ({ page }) => {
  await entrar(page);
  const seccion = page.locator("#ia");
  await seccion.scrollIntoViewIfNeeded();
  const escena = seccion.locator(".escena-ia");
  await expect(escena).toHaveAttribute("aria-hidden", "true");
  await expect(escena.locator(".escena-ia-anillo")).toHaveCount(6);
  await expect(escena.locator(".escena-ia-orbita")).toHaveCount(4);
  await seccion.getByRole("tab").nth(2).click();
  const activas = await escena.locator("[data-parte][data-activa='true']").evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute("data-parte")));
  expect(activas.sort()).toEqual(["hooks", "pruebas", "reglas"]);
  await seccion.getByRole("tab").nth(1).click();
  const lejana = await escena.locator("[data-parte][data-activa='true']").evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute("data-parte")));
  expect(lejana).toEqual(["orbita-lejana"]);
  await seccion.getByRole("tab").nth(3).click();
  expect(await escena.locator("[data-parte][data-activa='false']").count()).toBe(0);
});

test("la escena tiene una descripción equivalente para lectores de pantalla", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#ia .solo-lectores").first()).toContainText("cuatro agentes");
});

test("la escena gira en 3D con movimiento normal", async ({ page }) => {
  await entrar(page);
  await page.locator("#ia").scrollIntoViewIfNeeded();
  const orbita = page.locator("#ia .escena-ia-orbita").first();
  await expect(orbita).toBeAttached();
  expect(await orbita.evaluate((nodo) => getComputedStyle(nodo).animationName)).toBe("orbita-giro");
  expect(await page.locator("#ia .escena-ia-plano").evaluate((nodo) => getComputedStyle(nodo).transform)).not.toBe("none");
});

test("con movimiento reducido la escena queda estática", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const escena = page.locator("#ia .escena-ia");
  await expect(escena.locator(".escena-ia-orbita").first()).toBeAttached();
  await escena.scrollIntoViewIfNeeded();
  const animaciones = await escena.evaluate((nodo) => nodo.getAnimations({ subtree: true }).filter((animacion) => animacion.playState === "running").length);
  expect(animaciones).toBe(0);
});

test("en móvil la escena cabe sin desbordar la página", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "solo móvil");
  await entrar(page);
  await page.locator("#ia").scrollIntoViewIfNeeded();
  const desborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(desborde).toBeLessThanOrEqual(0);
  const alturas = await page.locator("#ia").getByRole("tab").evaluateAll((nodos) => nodos.map((nodo) => nodo.getBoundingClientRect().height));
  for (const altura of alturas) expect(altura).toBeGreaterThanOrEqual(44);
});
