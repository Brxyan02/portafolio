import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const titulos = ["Proyectos", "Experiencia", "IA agéntica", "Tecnologías", "Hackatones y logros", "Formación y certificaciones", "Sobre mí", "Contacto"];

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("las cabeceras son limpias: un solo componente, sin prefijo, número, chip ni efectos", async ({ page }) => {
  await entrar(page);
  await expect(page.locator(".seccion .cab")).toHaveCount(titulos.length - 1);
  for (const titulo of titulos) await expect(page.getByRole("heading", { level: 2, name: titulo, exact: true })).toHaveCount(1);
  const textos = await page.locator(".seccion .cab").evaluateAll((nodos) => nodos.map((nodo) => nodo.textContent));
  for (const texto of textos) expect(texto).not.toMatch(/~\/|\$ |> |\d|SECCIÓN/);
  expect(await page.locator(".cab-chip, .cab-marco, .cab-esquina, .cab-lluvia, .matrix, .seccion-numero, .prefijo-terminal, .seccion-ruta").count()).toBe(0);
  const animaciones = await page.locator(".cab, .cab *").evaluateAll((nodos) => nodos.reduce((suma, nodo) => suma + nodo.getAnimations().length, 0));
  expect(animaciones).toBe(0);
});

test("Contacto tiene un solo titular, el gran Hablemos., con el ancla y el nombre accesible", async ({ page }) => {
  await entrar(page);
  const titular = page.locator("#contacto-titulo");
  await expect(titular).toHaveText("Hablemos.");
  await expect(page.getByRole("heading", { level: 2, name: "Contacto" })).toHaveCount(1);
  await expect(page.locator("#contacto .cab")).toHaveCount(0);
});

test("las cabeceras no desbordan en 390 px y el título contrasta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await entrar(page);
  for (const id of ["formacion", "hackatones", "tecnologias"]) await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(await page.locator("#formacion-titulo").evaluate((nodo) => getComputedStyle(nodo).color)).toBe("rgb(220, 252, 231)");
  expect(await page.locator("#formacion-titulo").evaluate((nodo) => nodo.getBoundingClientRect().right)).toBeLessThanOrEqual(390);
});
