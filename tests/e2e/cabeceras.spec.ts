import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const titulos = ["Proyectos", "Experiencia", "IA agéntica", "Tecnologías", "Hackatones y logros", "Formación y certificaciones", "Sobre mí", "Contacto"];

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("las cabeceras de sección no llevan prefijo de terminal ni números decorativos y su título accesible aparece una vez", async ({ page }) => {
  await entrar(page);
  const cabeceras = page.locator("#proyectos .cab, .seccion .cab");
  await expect(cabeceras).toHaveCount(titulos.length);
  for (const titulo of titulos) {
    const encabezado = page.getByRole("heading", { level: 2, name: titulo, exact: true });
    await expect(encabezado).toHaveCount(1);
  }
  const textos = await cabeceras.evaluateAll((nodos) => nodos.map((nodo) => nodo.textContent));
  for (const texto of textos) {
    expect(texto).not.toMatch(/~\/|\$ |> |\d/);
    expect(texto).not.toContain("SECCIÓN");
  }
  expect(await page.locator(".seccion-numero, .prefijo-terminal, .seccion-ruta").count()).toBe(0);
  const lectores = await page.evaluate(() => [...document.querySelectorAll(".seccion h2")].map((h) => String(h.getAttribute("aria-label"))));
  expect(lectores).toEqual(titulos);
});

test("el título se revela y termina con el texto real sin glifos", async ({ page }) => {
  await entrar(page);
  await page.locator("#formacion .cab").scrollIntoViewIfNeeded();
  const titulo = page.locator("#formacion-titulo");
  await expect(titulo.locator(".mx[data-fase]")).toHaveCount(0, { timeout: 4000 });
  await expect(titulo).toHaveText("Formación y certificaciones");
  await expect(page.locator("#formacion .cab")).toHaveAttribute("data-visto", "true");
});

test.describe("con movimiento reducido", () => {
  test.use({ reducedMotion: "reduce" });

  test("el título final se ve de inmediato, sin glifos ni lluvia", async ({ page }) => {
    await page.goto("/");
    const titulo = page.locator("#proyectos-titulo");
    await expect(titulo).toHaveText("Proyectos");
    await expect(titulo.locator(".mx[data-fase]")).toHaveCount(0);
    await expect(page.locator(".matrix[data-matrix='pendiente']")).toHaveCount(0);
    await expect(page.locator(".cab-lluvia")).toHaveCount(0);
  });
});

test("la lluvia de glifos es tenue, limitada y solo vive junto al título visible", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo escritorio");
  await entrar(page);
  await page.locator("#contacto").scrollIntoViewIfNeeded();
  const lluvia = page.locator("#contacto .cab-lluvia");
  await expect(lluvia).toHaveCount(1);
  expect(await lluvia.locator(".cab-lluvia-columna").count()).toBeLessThanOrEqual(8);
  expect(await lluvia.locator(".cab-lluvia-columna").first().evaluate((nodo) => Number(getComputedStyle(nodo).opacity))).toBeLessThanOrEqual(0.12);
  await page.locator("#inicio").scrollIntoViewIfNeeded();
  await expect(page.locator(".cab-lluvia")).toHaveCount(0);
});

test("las cabeceras no desbordan en 390 px y el título contrasta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await entrar(page);
  for (const id of ["formacion", "hackatones", "contacto"]) await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const cajas = await page.locator(".cab-marco").evaluateAll((nodos) => nodos.map((nodo) => nodo.getBoundingClientRect().right));
  for (const derecha of cajas) expect(derecha).toBeLessThanOrEqual(390);
  expect(await page.locator("#formacion-titulo").evaluate((nodo) => getComputedStyle(nodo).color)).toBe("rgb(220, 252, 231)");
});
