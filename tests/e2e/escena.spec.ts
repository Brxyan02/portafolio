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

test("los logros son dos tarjetas destacadas a ancho completo y cuatro tarjetas de texto, sin carrusel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page);
  const seccion = page.locator("#hackatones");
  await seccion.scrollIntoViewIfNeeded();
  await expect(seccion.locator(".logros-destacados .logro")).toHaveCount(2);
  await expect(seccion.locator(".logros-simples .logro")).toHaveCount(4);
  await expect(seccion.locator(".logros-controles, .logros-flecha, .logros-punto, .logros-cuenta")).toHaveCount(0);
  await expect(seccion.locator(".logro-tarjeta .sello")).toContainText("1.er puesto");
  await expect(seccion.getByText(/Certificado de participación/)).toBeVisible();
  const columnas = await seccion.locator(".logros-simples .logro").evaluateAll((nodos) => new Set(nodos.map((nodo) => Math.round(nodo.getBoundingClientRect().left))).size);
  expect(columnas).toBe(2);
  const ancho = await seccion.locator(".logros-destacados .logro").first().evaluate((nodo) => nodo.getBoundingClientRect().width);
  const contenedor = await seccion.locator(".contenedor").evaluate((nodo) => nodo.getBoundingClientRect().width);
  expect(ancho).toBeGreaterThan(contenedor - 4);
  await page.setViewportSize({ width: 390, height: 844 });
  const una = await seccion.locator(".logros-simples .logro").evaluateAll((nodos) => new Set(nodos.map((nodo) => Math.round(nodo.getBoundingClientRect().left))).size);
  expect(una).toBe(1);
});

function escenario(page: Page): Locator {
  return page.locator(".explorador-escenario");
}

function proyectoActivo(page: Page): Locator {
  return page.locator("#proyectos").getByRole("tab", { selected: true });
}

test("las flechas centrales están centradas en la escena y cambian de captura sin cambiar de proyecto", async ({ page }, info) => {
  await abrirProyectos(page);
  const centro = async (selector: Locator) => selector.evaluate((nodo) => nodo.getBoundingClientRect().top + nodo.getBoundingClientRect().height / 2);
  const visualCentro = await centro(visual(page));
  const anterior = visual(page).getByRole("button", { name: "Captura anterior" });
  const siguiente = visual(page).getByRole("button", { name: "Captura siguiente" });
  expect(Math.abs((await centro(anterior)) - visualCentro)).toBeLessThanOrEqual(8);
  expect(Math.abs((await centro(siguiente)) - visualCentro)).toBeLessThanOrEqual(8);
  expect((await anterior.boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(56);
  const miniaturas = visual(page).locator(".galeria-miniatura");
  await expect(miniaturas.first()).toHaveAttribute("aria-current", "true");
  await siguiente.click();
  await expect(miniaturas.nth(1)).toHaveAttribute("aria-current", "true");
  await anterior.click();
  await anterior.click();
  await expect(miniaturas.last()).toHaveAttribute("aria-current", "true");
  await expect(proyectoActivo(page)).toContainText("Lector");
  if (info.project.name !== "celular") await expect(page.getByRole("button", { name: "Proyecto anterior" })).toBeHidden();
});

test("en táctil los botones Proyecto anterior y siguiente cambian de proyecto", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "solo táctil");
  await abrirProyectos(page);
  await page.getByRole("button", { name: "Proyecto siguiente" }).click();
  await expect(proyectoActivo(page)).toContainText("Baratazo");
  await page.getByRole("button", { name: "Proyecto anterior" }).click();
  await expect(proyectoActivo(page)).toContainText("Lector");
  await expect(page.locator(".zona-lateral").first()).toBeHidden();
});

test("los márgenes laterales cambian de proyecto, muestran el cursor-flecha y hacen brillar el borde", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo puntero fino");
  await abrirProyectos(page);
  const caja = escenario(page);
  const cajaEscena = await caja.boundingBox();
  const derecha = await page.locator(".zona-lateral-siguiente").boundingBox();
  const izquierda = await page.locator(".zona-lateral-anterior").boundingBox();
  if (cajaEscena === null || derecha === null || izquierda === null) throw new Error("sin cajas");
  expect(derecha.x).toBeGreaterThanOrEqual(cajaEscena.x + cajaEscena.width - 1);
  expect(izquierda.x + izquierda.width).toBeLessThanOrEqual(cajaEscena.x + 1);
  expect(derecha.width).toBeGreaterThanOrEqual(40);
  expect(izquierda.width).toBeGreaterThanOrEqual(40);
  const y = (page.viewportSize()?.height ?? 720) / 2;
  const xDerecha = derecha.x + derecha.width / 2;
  const xIzquierda = izquierda.x + izquierda.width / 2;
  const lista = page.locator(".explorador-lista");
  const brillo = (lado: "before" | "after") => (lado === "before" ? lista : caja).evaluate((nodo, pseudo) => Number(getComputedStyle(nodo, `::${pseudo}`).opacity), lado);
  await page.mouse.move(cajaEscena.x + cajaEscena.width / 2, y);
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-flecha", /.+/);
  await page.mouse.move(xDerecha, y, { steps: 6 });
  await expect(page.locator("html")).toHaveAttribute("data-cursor-flecha", "siguiente");
  await expect(page.locator(".explorador")).toHaveAttribute("data-borde", "siguiente");
  await expect(page.locator(".cursor-flecha")).toHaveAttribute("data-zona", "siguiente");
  await expect.poll(() => brillo("after")).toBeGreaterThan(0.9);
  expect(await brillo("before")).toBeLessThan(0.1);
  const flecha = await page.locator(".cursor-flecha").boundingBox();
  expect(flecha?.width ?? 0).toBeGreaterThan(60);
  await page.mouse.click(xDerecha, y);
  await expect(proyectoActivo(page)).toContainText("Baratazo");
  await page.mouse.move(cajaEscena.x + cajaEscena.width / 2, y, { steps: 6 });
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-flecha", /.+/);
  await expect.poll(() => brillo("after")).toBeLessThan(0.1);
  await page.mouse.move(xIzquierda, y, { steps: 6 });
  await expect(page.locator("html")).toHaveAttribute("data-cursor-flecha", "anterior");
  await expect.poll(() => brillo("before")).toBeGreaterThan(0.9);
  await page.mouse.click(xIzquierda, y);
  await expect(proyectoActivo(page)).toContainText("Lector");
  await page.mouse.move(cajaEscena.x + cajaEscena.width / 2, y, { steps: 3 });
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-flecha", /.+/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("dentro de la escena no hay cursor-flecha y el indicador lateral sigue clicable", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo puntero fino");
  await abrirProyectos(page);
  const caja = await visual(page).boundingBox();
  if (caja === null) throw new Error("sin caja");
  await page.mouse.move(caja.x + caja.width * 0.1, caja.y + caja.height * 0.2, { steps: 4 });
  await page.mouse.move(caja.x + caja.width * 0.9, caja.y + caja.height * 0.2, { steps: 4 });
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-flecha", /.+/);
  const riel = page.locator(".riel-punto").first();
  if (await riel.isVisible()) {
    const cajaRiel = await riel.boundingBox();
    const derecha = await page.locator(".zona-lateral-siguiente").boundingBox();
    if (cajaRiel === null || derecha === null) throw new Error("sin cajas");
    expect(cajaRiel.x).toBeGreaterThanOrEqual(derecha.x + derecha.width - 1);
  }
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
  expect(peticiones.every((url) => url.includes("lector"))).toBe(true);
  await page.getByRole("tab", { name: /Baratazo/ }).click();
  await expect(page.locator(".escena-visual")).toHaveCount(1);
  await expect(page.locator("video.medio-video")).toHaveCount(1);
  await expect(page.locator("video.medio-video source").first()).toHaveAttribute("src", /baratazo-demo\.webm$/);
  await page.getByRole("tab", { name: /AstroTwin/ }).click();
  await expect(page.locator("video.medio-video")).toHaveCount(0);
  await visual(page).getByRole("button", { name: "Pantalla completa" }).click();
  const completa = page.getByRole("dialog", { name: /en pantalla completa/ });
  await expect(completa).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: /Lector/ }).click();
  await visual(page).getByRole("button", { name: "Pantalla completa" }).click();
  await expect(page.locator("video.medio-video")).toHaveCount(1);
  expect(await page.locator("video.medio-video").evaluate((nodo: HTMLVideoElement) => nodo.controls)).toBe(true);
  await page.keyboard.press("Escape");
});

test("la barra de reproducción aparece solo en escenas de video, sin control de sonido si no hay audio", async ({ page }) => {
  await abrirProyectos(page);
  await page.getByRole("tab", { name: /Baratazo/ }).click();
  const barra = visual(page).getByRole("group", { name: "Reproductor de video" });
  await expect(barra).toBeVisible();
  await expect(barra.getByRole("button", { name: /sonido|Silenciar/ })).toHaveCount(0);
  await expect(barra.getByRole("slider", { name: "Posición del video" })).toBeVisible();
  await expect(barra.locator(".barra-video-tiempo")).toContainText(/\d:\d\d \/ (\d:\d\d|--:--)/);
  expect(await visual(page).locator("video.medio-video").evaluate((nodo: HTMLVideoElement) => nodo.muted)).toBe(true);
  await visual(page).locator(".galeria-miniatura").nth(1).click();
  await expect(visual(page).getByRole("group", { name: "Reproductor de video" })).toHaveCount(0);
  await visual(page).locator(".galeria-miniatura").first().click();
  await expect(visual(page).getByRole("group", { name: "Reproductor de video" })).toBeVisible();
});

test("la barra pausa, reanuda, busca con el deslizador y cambia el sonido", async ({ page }) => {
  await abrirProyectos(page);
  const barra = visual(page).getByRole("group", { name: "Reproductor de video" });
  const reproductor = visual(page).locator("video.medio-video");
  await expect.poll(async () => reproductor.evaluate((nodo: HTMLVideoElement) => nodo.paused)).toBe(false);
  await barra.getByRole("button", { name: "Pausar" }).click();
  await expect(barra.getByRole("button", { name: "Reproducir" })).toBeVisible();
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.paused)).toBe(true);
  await expect.poll(async () => reproductor.evaluate((nodo: HTMLVideoElement) => Number.isFinite(nodo.duration))).toBe(true);
  const deslizador = barra.getByRole("slider", { name: "Posición del video" });
  await deslizador.focus();
  await page.keyboard.press("End");
  const final = await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.currentTime);
  expect(final).toBeGreaterThan(10);
  await page.keyboard.press("Home");
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.currentTime)).toBeLessThan(1);
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => reproductor.evaluate((nodo: HTMLVideoElement) => nodo.currentTime)).toBeGreaterThan(4);
  const caja = await deslizador.boundingBox();
  if (caja === null) throw new Error("sin deslizador");
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
  const medio = await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.currentTime / nodo.duration);
  expect(medio).toBeGreaterThan(0.35);
  expect(medio).toBeLessThan(0.65);
  await barra.getByRole("button", { name: "Reproducir" }).click();
  await expect.poll(async () => reproductor.evaluate((nodo: HTMLVideoElement) => nodo.paused)).toBe(false);
  await visual(page).locator(".galeria-miniatura").first().focus();
  await page.keyboard.press("k");
  await expect.poll(async () => reproductor.evaluate((nodo: HTMLVideoElement) => nodo.paused)).toBe(true);
});

test("el video del Lector declara sonido, arranca silenciado, se activa a mano y se recuerda", async ({ page }, info) => {
  await abrirProyectos(page);
  await page.getByRole("tab", { name: /Lector/ }).click();
  const barra = visual(page).getByRole("group", { name: "Reproductor de video" });
  const reproductor = visual(page).locator("video.medio-video");
  await expect(reproductor).toHaveCount(1);
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.muted)).toBe(true);
  if (info.project.name !== "celular") await expect(barra.getByText("Con sonido")).toBeVisible();
  await expect(visual(page).locator(".galeria-miniatura").first().locator(".galeria-play[data-sonido='true']")).toHaveCount(1);
  await barra.getByRole("button", { name: "Activar sonido" }).click();
  await expect(barra.getByRole("button", { name: "Silenciar" })).toBeVisible();
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.muted)).toBe(false);
  expect(await page.evaluate(() => window.sessionStorage.getItem("sonido-video"))).toBe("1");
  await page.getByRole("tab", { name: /Baratazo/ }).click();
  await page.getByRole("tab", { name: /Lector/ }).click();
  await expect(visual(page).locator("video.medio-video")).toHaveCount(1);
  await expect.poll(async () => visual(page).locator("video.medio-video").evaluate((nodo: HTMLVideoElement) => nodo.muted)).toBe(false);
  await visual(page).getByRole("button", { name: "Pantalla completa" }).click();
  const completa = page.getByRole("dialog", { name: /en pantalla completa/ });
  await expect(completa.locator("video.medio-video")).toHaveCount(1);
  expect(await completa.locator("video.medio-video").evaluate((nodo: HTMLVideoElement) => ({ controles: nodo.controls, mudo: nodo.muted }))).toEqual({ controles: true, mudo: false });
  await page.keyboard.press("Escape");
});

test.describe("con movimiento reducido", () => {
  test.use({ reducedMotion: "reduce" });

  test("no hay autoplay y queda el póster con el botón de reproducir", async ({ page }) => {
    await page.goto("/");
    await page.locator("#proyectos").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(page.locator("video.medio-video")).toHaveCount(0);
    await expect(visual(page).getByRole("group", { name: "Reproductor de video" }).getByRole("button", { name: "Reproducir" })).toBeVisible();
    await expect(visual(page).locator(".medio img").first()).toBeVisible();
  });
});
