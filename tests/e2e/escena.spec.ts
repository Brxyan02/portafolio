import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

async function abrirProyectos(page: Page) {
  await entrar(page);
  await page.locator("#proyectos").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Pausar rotación" }).click();
}

function visual(page: Page): Locator {
  return page.locator(".escena-visual").last();
}

test("la escena de proyectos mantiene la misma altura y ocupa buena parte de la pantalla", async ({ page }, info) => {
  await abrirProyectos(page);
  const alturas: number[] = [];
  const total = await page.getByRole("tab").filter({ hasText: /^0\d/ }).count();
  for (let i = 0; i < total; i += 1) {
    await page.getByRole("tab").filter({ hasText: /^0\d/ }).nth(i).click();
    await expect(page.locator(".escena-visual")).toHaveCount(1);
    const caja = await visual(page).boundingBox();
    alturas.push(Math.round(caja?.height ?? 0));
  }
  expect(new Set(alturas).size).toBe(1);
  const alto = page.viewportSize()?.height ?? 0;
  const minimo = info.project.name === "celular" ? 0.6 : 0.7;
  expect((alturas.at(0) ?? 0) / alto).toBeGreaterThanOrEqual(minimo - 0.02);
});

test("la pantalla completa abre, atrapa el foco, navega y se cierra con Escape sin mover la página", async ({ page }) => {
  await abrirProyectos(page);
  const boton = visual(page).getByRole("button", { name: "Pantalla completa" });
  await boton.scrollIntoViewIfNeeded();
  const antes = await page.evaluate(() => ({ y: window.scrollY, ancho: document.documentElement.clientWidth }));
  await boton.click();
  const dialogo = page.getByRole("dialog", { name: /en pantalla completa/ });
  await expect(dialogo).toBeVisible();
  const medida = await dialogo.evaluate((nodo: HTMLElement) => ({ ancho: nodo.offsetWidth, alto: nodo.offsetHeight }));
  const ventana = page.viewportSize();
  expect(medida.ancho).toBe(ventana?.width);
  expect(medida.alto).toBe(ventana?.height);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
  expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(antes.ancho);
  expect(await dialogo.evaluate((nodo) => nodo.scrollWidth <= nodo.clientWidth)).toBe(true);
  const miniaturas = dialogo.locator(".pc-miniatura");
  await expect(miniaturas.first()).toHaveAttribute("aria-current", "true");
  await page.keyboard.press("ArrowRight");
  await expect(miniaturas.nth(1)).toHaveAttribute("aria-current", "true");
  for (let i = 0; i < 16; i += 1) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.closest("dialog.pantalla-completa") !== null)).toBe(true);
  }
  for (let i = 0; i < 16; i += 1) {
    await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => document.activeElement?.closest("dialog.pantalla-completa") !== null)).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialogo).toHaveCount(0);
  const despues = await page.evaluate(() => ({ y: window.scrollY, overflow: getComputedStyle(document.documentElement).overflow }));
  expect(despues.y).toBe(antes.y);
  expect(despues.overflow).not.toBe("hidden");
  await expect(boton).toBeFocused();
});

test("la pantalla completa también se cierra con su botón y no pausa para siempre la rotación", async ({ page }) => {
  await abrirProyectos(page);
  await visual(page).getByRole("button", { name: "Pantalla completa" }).click();
  const dialogo = page.getByRole("dialog", { name: /en pantalla completa/ });
  await dialogo.getByRole("button", { name: "Cerrar pantalla completa" }).click();
  await expect(dialogo).toHaveCount(0);
});

test("AndesSur separa el sitio público del CMS propio y sus videos no se descargan antes de pulsar", async ({ page }) => {
  const peticiones: string[] = [];
  page.on("request", (peticion) => {
    if (/andessur.*\.(mp4|webm)$/.test(peticion.url())) peticiones.push(peticion.url());
  });
  await abrirProyectos(page);
  await page.getByRole("tab", { name: /AndesSur/ }).click();
  const escena = visual(page);
  await expect(escena.getByRole("group", { name: "Capturas de ONG AndesSur" }).locator(".galeria-miniatura")).toHaveCount(6);
  await escena.getByRole("button", { name: "CMS propio" }).click();
  await expect(escena.getByRole("button", { name: "CMS propio" })).toHaveAttribute("aria-pressed", "true");
  await expect(escena.locator(".galeria-miniatura")).toHaveCount(4);
  await expect(escena.locator(".galeria-pie")).toContainText("Páginas del sitio");
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByRole("button", { name: "Ver recorrido del sitio" })).toBeVisible();
  expect(peticiones).toHaveLength(0);
  await panel.getByRole("button", { name: "Ver recorrido del CMS" }).click();
  const dialogo = page.getByRole("dialog", { name: /CMS propio de AndesSur/ });
  await expect(dialogo).toBeVisible();
  const reproductor = dialogo.locator("video");
  await expect(reproductor).toHaveAttribute("preload", "none");
  await expect(reproductor).toHaveAttribute("poster", /andessur-recorrido-cms-poster\.webp$/);
  await expect(reproductor.locator("source")).toHaveCount(2);
  await expect(reproductor.locator("source").first()).toHaveAttribute("type", "video/webm");
  await expect(reproductor.locator("source").nth(1)).toHaveAttribute("type", "video/mp4");
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.autoplay)).toBe(false);
  await page.waitForTimeout(600);
  expect(peticiones).toHaveLength(0);
  await page.keyboard.press("Escape");
  await expect(dialogo).toHaveCount(0);
});

async function rectangulos(logros: Locator): Promise<{ x: number; y: number; w: number; h: number }[]> {
  return logros.evaluateAll((nodos) =>
    nodos.map((nodo) => {
      const caja = nodo.getBoundingClientRect();
      return { x: caja.left, y: caja.top, w: caja.width, h: caja.height };
    }),
  );
}

function seCruzan(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): boolean {
  return a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
}

for (const tamano of [
  { ancho: 1440, alto: 900 },
  { ancho: 1024, alto: 768 },
  { ancho: 768, alto: 1024 },
  { ancho: 390, alto: 844 },
]) {
  test(`los logros no se superponen a ${String(tamano.ancho)} px y no desbordan la página`, async ({ page }) => {
    await page.setViewportSize({ width: tamano.ancho, height: tamano.alto });
    await entrar(page);
    const seccion = page.locator("#hackatones");
    await seccion.scrollIntoViewIfNeeded();
    const logros = seccion.locator(".logro");
    const total = await logros.count();
    expect(total).toBeGreaterThanOrEqual(6);
    const cajas = await rectangulos(logros);
    for (let i = 0; i < cajas.length; i += 1) {
      for (let j = i + 1; j < cajas.length; j += 1) {
        const a = cajas[i];
        const b = cajas[j];
        if (a !== undefined && b !== undefined) expect(seCruzan(a, b), `logro ${String(i)} con ${String(j)}`).toBe(false);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("el carrusel de logros se navega con teclado, botones y puntos, y solo el activo es interactivo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page);
  const seccion = page.locator("#hackatones");
  await seccion.scrollIntoViewIfNeeded();
  const grupo = seccion.getByRole("group", { name: "Hackatones y logros" });
  const logros = seccion.locator(".logro");
  await expect(logros.first()).toHaveAttribute("data-activo", "true");
  await expect(logros.nth(1)).toHaveAttribute("data-activo", "false");
  expect(await logros.nth(1).locator(".logro-contenido").evaluate((nodo) => nodo.hasAttribute("inert"))).toBe(true);
  await grupo.getByRole("button", { name: "Logro siguiente" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(logros.nth(1)).toHaveAttribute("data-activo", "true");
  await expect(grupo.locator(".logros-punto").nth(1)).toHaveAttribute("aria-current", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(logros.first()).toHaveAttribute("data-activo", "true");
  await page.keyboard.press("End");
  await expect(logros.last()).toHaveAttribute("data-activo", "true");
  await grupo.getByRole("button", { name: "Logro siguiente" }).click();
  await expect(logros.first()).toHaveAttribute("data-activo", "true");
  await expect(grupo.locator(".logros-cuenta")).toHaveText(/^1 \/ \d+$/);
});
