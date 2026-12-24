import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const secciones = ["inicio", "proyectos", "experiencia", "ia", "tecnologias", "hackatones", "formacion", "contacto"];

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

for (const ancho of [1440, 390]) {
  test(`los párrafos de cada sección respetan la escala a ${String(ancho)} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await entrar(page);
    for (const id of secciones) {
      const tamanos = await page.locator(`#${id} p`).evaluateAll((nodos) =>
        nodos
          .filter((nodo) => nodo instanceof HTMLElement && nodo.offsetParent !== null && nodo.getBoundingClientRect().width > 2 && !nodo.classList.contains("solo-lectores") && !nodo.classList.contains("galeria-pie") && !nodo.classList.contains("nota-proyecto") && nodo.textContent.trim().length > 0)
          .map((nodo) => ({ texto: nodo.textContent.trim(), tamano: Number.parseFloat(getComputedStyle(nodo).fontSize) })),
      );
      for (const { texto, tamano } of tamanos) {
        expect(tamano, `${id}: ${texto.slice(0, 40)}`).toBeLessThanOrEqual(22);
        if (texto.length > 90) expect(tamano, `${id}: ${texto.slice(0, 40)}`).toBeGreaterThanOrEqual(16);
        expect(tamano, `${id}: ${texto.slice(0, 40)}`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("el titular de Contacto no supera 1,15 veces el título de sección y las variables existen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page);
  const medidas = await page.evaluate(() => {
    const px = (selector: string) => {
      const nodo = document.querySelector(selector);
      if (nodo === null) throw new Error(selector);
      return Number.parseFloat(getComputedStyle(nodo).fontSize);
    };
    const raiz = getComputedStyle(document.documentElement);
    return {
      contacto: px("#contacto-titulo"),
      seccion: px("#proyectos-titulo"),
      variables: ["--texto-cuerpo", "--texto-lead", "--texto-pequeno", "--texto-etiqueta", "--titulo-hero", "--titulo-seccion", "--titulo-sub"].map((nombre) => raiz.getPropertyValue(nombre).trim()),
    };
  });
  expect(medidas.contacto).toBeLessThanOrEqual(medidas.seccion * 1.15);
  for (const valor of medidas.variables) expect(valor).not.toBe("");
});

test("ningún título de sección ni de tarjeta rompe la escala de tres niveles", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page);
  const secciones2 = await page.locator(".seccion h2").evaluateAll((nodos) => nodos.map((nodo) => Number.parseFloat(getComputedStyle(nodo).fontSize)));
  expect(new Set(secciones2.map((valor) => Math.round(valor))).size).toBe(1);
  const subs = await page.locator(".seccion h3").evaluateAll((nodos) => nodos.filter((nodo) => nodo instanceof HTMLElement && nodo.offsetParent !== null).map((nodo) => Number.parseFloat(getComputedStyle(nodo).fontSize)));
  for (const valor of subs) expect(valor).toBeLessThan((secciones2[0] ?? 0) + 1);
});
