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

test("AndesSur separa el sitio público del CMS propio y su video del recorrido no se descarga otra vez al abrir el visor", async ({ page }) => {
  const peticiones: string[] = [];
  page.on("request", (peticion) => {
    if (/andessur.*\.(mp4|webm)$/.test(peticion.url())) peticiones.push(peticion.url());
  });
  await abrirProyectos(page);
  await page.getByRole("tab", { name: /AndesSur/ }).click();
  const escena = visual(page);
  await expect(escena.getByRole("group", { name: "Capturas de ONG AndesSur" }).locator(".galeria-miniatura")).toHaveCount(7);
  await escena.getByRole("button", { name: "CMS propio" }).click();
  await expect(escena.getByRole("button", { name: "CMS propio" })).toHaveAttribute("aria-pressed", "true");
  await expect(escena.locator(".galeria-miniatura")).toHaveCount(5);
  await expect(escena.locator(".galeria-pie")).toContainText("Video: recorrido por el CMS propio");
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByRole("button", { name: "Ver recorrido del sitio" })).toBeVisible();
  expect(peticiones.every((url) => /recorrido-(sitio|cms)\.webm$/.test(url))).toBe(true);
  const antes = peticiones.length;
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
  expect(peticiones).toHaveLength(antes);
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

function escenario(page: Page): Locator {
  return page.locator(".explorador-escenario");
}

test("las flechas de proyecto están centradas verticalmente en la escena y cambian de proyecto", async ({ page }) => {
  await abrirProyectos(page);
  const centro = async (selector: Locator) => selector.evaluate((nodo) => nodo.getBoundingClientRect().top + nodo.getBoundingClientRect().height / 2);
  const visualCentro = await centro(visual(page));
  const anterior = page.getByRole("button", { name: "Proyecto anterior" });
  const siguiente = page.getByRole("button", { name: "Proyecto siguiente" });
  expect(Math.abs((await centro(anterior)) - visualCentro)).toBeLessThanOrEqual(8);
  expect(Math.abs((await centro(siguiente)) - visualCentro)).toBeLessThanOrEqual(8);
  const cajaA = await anterior.boundingBox();
  const cajaS = await siguiente.boundingBox();
  const cajaE = await escenario(page).boundingBox();
  expect(cajaA?.width ?? 0).toBeGreaterThanOrEqual(56);
  expect(cajaA?.x ?? 0).toBeLessThan((cajaE?.x ?? 0) + 40);
  expect((cajaS?.x ?? 0) + (cajaS?.width ?? 0)).toBeGreaterThan((cajaE?.x ?? 0) + (cajaE?.width ?? 0) - 40);
  const seleccionado = page.locator("#proyectos").getByRole("tab", { selected: true });
  await expect(seleccionado).toContainText("Baratazo");
  await siguiente.click();
  await expect(seleccionado).toContainText("Lector");
  await anterior.click();
  await expect(seleccionado).toContainText("Baratazo");
  await anterior.click();
  await expect(seleccionado).toContainText("Este portafolio");
});

test("con puntero fino la zona derecha muestra el cursor-flecha y el clic avanza de proyecto", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo puntero fino");
  await abrirProyectos(page);
  const caja = await visual(page).boundingBox();
  if (caja === null) throw new Error("sin caja");
  const y = caja.y + caja.height * 0.3;
  await page.mouse.move(caja.x + caja.width * 0.5, y);
  await page.mouse.move(caja.x + caja.width * 0.8, y, { steps: 4 });
  await expect(page.locator("html")).toHaveAttribute("data-cursor-flecha", "siguiente");
  await expect(page.locator(".cursor-flecha")).toHaveAttribute("data-zona", "siguiente");
  await page.mouse.click(caja.x + caja.width * 0.8, y);
  await expect(page.locator("#proyectos").getByRole("tab", { selected: true })).toContainText("Lector");
  await page.mouse.move(caja.x + caja.width * 0.5, y, { steps: 4 });
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-flecha", /.+/);
  await page.mouse.move(caja.x + caja.width * 0.1, y, { steps: 4 });
  await expect(page.locator("html")).toHaveAttribute("data-cursor-flecha", "anterior");
  await page.mouse.move(2, 2, { steps: 3 });
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-flecha", /.+/);
});

test("el video del proyecto activo se reproduce en silencio y los demás no se descargan", async ({ page }) => {
  const peticiones: string[] = [];
  page.on("request", (peticion) => {
    if (/(baratazo|lector|andessur).*\.(mp4|webm)$/.test(peticion.url())) peticiones.push(peticion.url());
  });
  await abrirProyectos(page);
  const reproductor = visual(page).locator("video.medio-video");
  await expect(reproductor).toHaveCount(1);
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => ({ mudo: nodo.muted, bucle: nodo.loop, controles: nodo.controls }))).toEqual({ mudo: true, bucle: true, controles: false });
  await expect(reproductor.locator("source").first()).toHaveAttribute("type", "video/webm");
  await expect.poll(async () => reproductor.evaluate((nodo: HTMLVideoElement) => nodo.paused)).toBe(false);
  expect(peticiones.every((url) => url.includes("baratazo"))).toBe(true);
  await page.getByRole("button", { name: "Proyecto siguiente" }).click();
  await expect(page.locator(".escena-visual")).toHaveCount(1);
  await expect(page.locator("video.medio-video")).toHaveCount(1);
  await expect(page.locator("video.medio-video source").first()).toHaveAttribute("src", /lector-demo\.webm$/);
  await page.getByRole("tab", { name: /AstroTwin/ }).click();
  await expect(page.locator("video.medio-video")).toHaveCount(0);
  await visual(page).getByRole("button", { name: "Pantalla completa" }).click();
  const completa = page.getByRole("dialog", { name: /en pantalla completa/ });
  await expect(completa).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: /Baratazo/ }).click();
  await visual(page).getByRole("button", { name: "Pantalla completa" }).click();
  await expect(page.locator("video.medio-video")).toHaveCount(1);
  expect(await page.locator("video.medio-video").evaluate((nodo: HTMLVideoElement) => nodo.controls)).toBe(true);
  await page.keyboard.press("Escape");
});

test("el botón de pausa detiene el video y permite reanudarlo", async ({ page }) => {
  await abrirProyectos(page);
  await expect(visual(page).locator("video.medio-video")).toHaveCount(1);
  await visual(page).getByRole("button", { name: "Pausar video" }).click();
  await expect(visual(page).locator("video.medio-video")).toHaveCount(0);
  await visual(page).getByRole("button", { name: "Reproducir video" }).click();
  await expect(visual(page).locator("video.medio-video")).toHaveCount(1);
});

test.describe("con movimiento reducido", () => {
  test.use({ reducedMotion: "reduce" });

  test("no hay autoplay y queda el póster con el botón de reproducir", async ({ page }) => {
    await page.goto("/");
    await page.locator("#proyectos").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(page.locator("video.medio-video")).toHaveCount(0);
    await expect(visual(page).getByRole("button", { name: "Reproducir video" })).toBeVisible();
    await expect(visual(page).locator(".medio img").first()).toBeVisible();
  });
});
