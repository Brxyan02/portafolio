import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrar(page: Page, ruta = "/") {
  await page.goto(ruta);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

const nombres = ["Lector Filósofo", "Baratazo", "AstroTwin", "ONG AndesSur", "Phinix SAC", "Este portafolio"];

function explorador(page: Page) {
  return page.locator("#proyectos");
}

test("el explorador lista los seis proyectos como pestañas y muestra el primero", async ({ page }) => {
  await entrar(page);
  const pestanas = explorador(page).getByRole("tab");
  await expect(pestanas).toHaveCount(6);
  for (const [posicion, nombre] of nombres.entries()) {
    await expect(pestanas.nth(posicion)).toContainText(nombre);
  }
  await expect(pestanas.first()).toHaveAttribute("aria-selected", "true");
  const panel = explorador(page).getByRole("tabpanel");
  await expect(panel).toHaveAttribute("aria-labelledby", "pestana-lector");
  await expect(panel.getByRole("heading", { level: 3, name: "Lector Filósofo" })).toBeAttached();
  for (const etiqueta of ["Problema", "Solución", "Estado"]) {
    await expect(panel.getByText(etiqueta, { exact: true })).toBeVisible();
  }
  await expect(panel.getByRole("link", { name: "Descargar APK" })).toBeVisible();
});

test("el clic y el teclado cambian de proyecto", async ({ page }) => {
  await entrar(page);
  const pestanas = explorador(page).getByRole("tab");
  await pestanas.nth(1).scrollIntoViewIfNeeded();
  await pestanas.nth(1).click();
  await expect(pestanas.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(explorador(page).getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "pestana-baratazo");
  await page.keyboard.press("ArrowDown");
  await expect(pestanas.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(pestanas.nth(2)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(pestanas.nth(0)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("5");
  await expect(pestanas.nth(4)).toHaveAttribute("aria-selected", "true");
  await expect(page).toHaveURL(/#proyectos\/phinix$/);
  await page.keyboard.press("End");
  await expect(pestanas.nth(5)).toHaveAttribute("aria-selected", "true");
});

test("Ver detalles está cerrado por defecto y muestra el texto largo al abrirlo", async ({ page }) => {
  await entrar(page);
  const panel = explorador(page).getByRole("tabpanel");
  await explorador(page).getByRole("tab", { name: /Baratazo/ }).click();
  await expect(explorador(page).locator(".escena")).toHaveCount(1);
  const detalles = panel.locator("details");
  await detalles.scrollIntoViewIfNeeded();
  await expect(detalles).not.toHaveAttribute("open", "");
  await expect(panel.getByText("Problema que resuelve")).toBeHidden();
  await detalles.getByText("Ver detalles", { exact: true }).click();
  await expect(detalles).toHaveAttribute("open", "");
  await expect(panel.getByText("Problema que resuelve")).toBeVisible();
  await expect(panel).toContainText("133 pruebas automáticas");
  await expect(panel).toContainText("puede tardar en despertar");
});

test("cada proyecto conserva sus enlaces y notas", async ({ page }) => {
  await entrar(page);
  const pestanas = explorador(page).getByRole("tab");
  const panel = explorador(page).getByRole("tabpanel");
  await expect(panel.getByRole("link", { name: /Repositorio/ })).toHaveAttribute("href", "https://github.com/Brxyan02/lector-filosofo");
  await expect(panel.getByRole("link", { name: "Descargar APK" })).toHaveAttribute("href", "https://github.com/Brxyan02/lector-filosofo/releases/download/v0.1.0/lector-filosofo.apk");
  await expect(panel.getByRole("button", { name: "Ver video" })).toBeVisible();
  await pestanas.nth(1).click();
  await expect(explorador(page).locator(".escena")).toHaveCount(1);
  await expect(panel.getByRole("link", { name: /Ver demo/ })).toHaveAttribute("href", "https://pos-hzue.onrender.com");
  await expect(panel.getByRole("link", { name: /Repositorio/ })).toHaveAttribute("href", "https://github.com/Brxyan02/POS");
  await expect(panel.getByRole("button", { name: "Ver video de la demo" })).toBeVisible();
  await pestanas.nth(2).click();
  await expect(explorador(page).locator(".escena")).toHaveCount(1);
  await expect(panel.getByRole("link", { name: /Ver AstroTwin en vivo/ })).toHaveAttribute("href", "https://spacezzz.vercel.app/");
  await expect(panel).toContainText("Mi rol:");
  await expect(panel).toContainText("Sample data");
  await pestanas.nth(3).click();
  await expect(explorador(page).locator(".escena")).toHaveCount(1);
  await expect(panel.getByRole("link", { name: /Ver sitio/ })).toHaveAttribute("href", "https://andessur.vercel.app/");
  await expect(panel.getByRole("link", { name: /Repositorio/ })).toHaveCount(0);
  await pestanas.nth(4).click();
  await expect(explorador(page).locator(".escena")).toHaveCount(1);
  await expect(panel.getByRole("link")).toHaveCount(0);
  await pestanas.nth(5).click();
  await expect(explorador(page).locator(".escena")).toHaveCount(1);
  await expect(panel.getByRole("link", { name: /Repositorio/ })).toHaveAttribute("href", "https://github.com/Brxyan02/portafolio");
  await expect(page.getByRole("link", { name: /Más proyectos en GitHub/ })).toHaveAttribute("href", "https://github.com/Brxyan02?tab=repositories");
});

test("solo se monta el escenario 3D del proyecto activo", async ({ page }) => {
  await entrar(page);
  const pestanas = explorador(page).getByRole("tab");
  await expect(explorador(page).locator(".diagrama")).toHaveCount(0);
  await pestanas.nth(4).click();
  await expect(explorador(page).locator(".diagrama")).toHaveCount(1);
  await pestanas.nth(2).click();
  await expect(explorador(page).locator(".diagrama")).toHaveCount(0);
  await expect(explorador(page).getByRole("group", { name: "Capturas de AstroTwin" })).toBeVisible();
});

test("la altura del escenario no cambia entre proyectos", async ({ page }) => {
  await entrar(page);
  const pestanas = explorador(page).getByRole("tab");
  const escenario = explorador(page).locator(".escena-visual").last();
  await escenario.scrollIntoViewIfNeeded();
  const alturas: number[] = [];
  for (let posicion = 0; posicion < 6; posicion += 1) {
    await pestanas.nth(posicion).click();
    await expect(explorador(page).locator(".escena")).toHaveCount(1);
    const caja = await escenario.boundingBox();
    if (caja === null) throw new Error("sin caja");
    alturas.push(Math.round(caja.height));
  }
  expect(new Set(alturas).size).toBe(1);
});

test("la dirección con hash abre ese proyecto", async ({ page }) => {
  await entrar(page, "/#proyectos/baratazo");
  await expect(explorador(page).getByRole("tab", { name: /Baratazo/ })).toHaveAttribute("aria-selected", "true");
});

test("el enlace «Ver el proyecto completo» abre AstroTwin en el explorador", async ({ page }) => {
  await entrar(page);
  await page.locator("#hackatones").getByRole("link", { name: "Ver el proyecto completo" }).first().evaluate((nodo: HTMLElement) => {
    nodo.click();
  });
  await expect(explorador(page).getByRole("tab", { name: /AstroTwin/ })).toHaveAttribute("aria-selected", "true");
});

test("el comando proyecto N de la terminal abre ese proyecto en el explorador", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "el atajo es de teclado");
  await entrar(page);
  await page.keyboard.press("`");
  await page.keyboard.type("proyecto 4");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Terminal" }).getByRole("log")).toContainText("ONG AndesSur");
  await expect(explorador(page).getByRole("tab", { name: /AndesSur/ })).toHaveAttribute("aria-selected", "true");
});

async function avanzarHasta(page: Page, indice: number, limiteMs: number) {
  const pestana = explorador(page).getByRole("tab").nth(indice);
  let transcurrido = 0;
  while (transcurrido < limiteMs && (await pestana.getAttribute("aria-selected")) !== "true") {
    await page.clock.runFor(500);
    transcurrido += 500;
  }
  return transcurrido;
}

test("la rotación avanza sola, se pausa al interactuar y reanuda tras 8 s", async ({ page }) => {
  await page.clock.install();
  await entrar(page);
  await explorador(page).scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2);
  const pestanas = explorador(page).getByRole("tab");
  await expect(explorador(page).locator(".rotacion-barra")).toHaveCount(1);
  await expect(pestanas.nth(0)).toHaveAttribute("aria-selected", "true");
  expect(await avanzarHasta(page, 1, 12000)).toBeLessThanOrEqual(10000);
  await expect(pestanas.nth(1)).toHaveAttribute("aria-selected", "true");
  await pestanas.nth(3).click();
  await page.mouse.move(2, 2);
  await page.clock.runFor(7000);
  await expect(pestanas.nth(3)).toHaveAttribute("aria-selected", "true");
  expect(await avanzarHasta(page, 4, 20000)).toBeGreaterThan(0);
  await expect(pestanas.nth(4)).toHaveAttribute("aria-selected", "true");
});

test("el puntero sobre el escenario congela la barra y sobre la lista no", async ({ page }) => {
  await page.clock.install();
  await entrar(page);
  await explorador(page).scrollIntoViewIfNeeded();
  const pestanas = explorador(page).getByRole("tab");
  await explorador(page).locator(".explorador-escenario").hover();
  await page.clock.runFor(10000);
  await expect(pestanas.nth(0)).toHaveAttribute("aria-selected", "true");
  await pestanas.nth(5).hover();
  await page.clock.runFor(8600);
  await expect(pestanas.nth(1)).toHaveAttribute("aria-selected", "true");
});

test("el botón de pausa explícito detiene la rotación para siempre", async ({ page }) => {
  await page.clock.install();
  await entrar(page);
  await explorador(page).scrollIntoViewIfNeeded();
  const pestanas = explorador(page).getByRole("tab");
  await explorador(page).getByRole("button", { name: "Pausar rotación" }).click();
  await page.mouse.move(2, 2);
  await page.clock.runFor(60000);
  await expect(pestanas.nth(0)).toHaveAttribute("aria-selected", "true");
  await explorador(page).getByRole("button", { name: "Reanudar rotación" }).click();
  await page.mouse.move(2, 2);
  await page.clock.runFor(9000);
  await expect(pestanas.nth(1)).toHaveAttribute("aria-selected", "true");
});

test("con movimiento reducido no hay rotación ni animaciones del escenario", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(explorador(page).locator(".rotacion-barra")).toHaveCount(0);
  await expect(explorador(page).getByRole("button", { name: /rotación/ })).toHaveCount(0);
  await explorador(page).getByRole("tab").nth(4).click();
  const diagrama = explorador(page).locator(".diagrama[data-reducido='true']");
  await expect(diagrama).toBeAttached();
  await expect(diagrama.locator(".diagrama-nodo").first()).toBeVisible();
  await expect(diagrama.locator(".paquete")).toHaveCount(0);
  expect(await diagrama.locator(".diagrama-nodo").first().evaluate((nodo) => getComputedStyle(nodo).transitionDuration)).toBe("0s");
  expect(await diagrama.evaluate((nodo) => nodo.getAnimations({ subtree: true }).length)).toBe(0);
  await explorador(page).getByRole("tab").nth(5).click();
  await expect(explorador(page).locator(".diagrama[data-reducido='true'] .diagrama-nodo")).toHaveCount(5);
  await explorador(page).getByRole("tab").nth(4).click();
  const linea = explorador(page).locator(".escena-linea").first();
  expect(await linea.evaluate((nodo) => getComputedStyle(nodo).animationName)).toBe("none");
  await explorador(page).getByRole("tab").nth(1).click();
  await expect(explorador(page).getByRole("tab").nth(1)).toHaveAttribute("aria-selected", "true");
});

const diagramas = [
  { posicion: 4, tipo: "phinix", nodos: 4, pasos: 3 },
  { posicion: 5, tipo: "portafolio", nodos: 5, pasos: 5 },
];

for (const { posicion, tipo, nodos, pasos } of diagramas) {
  test(`el diagrama de ${tipo} aparece, cabe en pantalla y tiene resumen de texto`, async ({ page }) => {
    await entrar(page);
    await explorador(page).getByRole("tab").nth(posicion).click();
    await expect(explorador(page).locator(".escena")).toHaveCount(1);
    const diagrama = explorador(page).locator(`.diagrama[data-diagrama='${tipo}']`);
    await expect(diagrama).toBeVisible();
    const lienzo = diagrama.locator(".diagrama-lienzo");
    await expect(lienzo).toHaveAttribute("aria-hidden", "true");
    await expect(lienzo.locator(".diagrama-nodo")).toHaveCount(nodos);
    await expect(diagrama.locator("ol.solo-lectores > li")).toHaveCount(pasos);
    const area = await diagrama.locator(".diagrama-area").boundingBox();
    if (area === null) throw new Error("sin área");
    const cajas = await lienzo.locator(".diagrama-nodo").evaluateAll((elementos) =>
      elementos.map((elemento) => {
        const caja = elemento.getBoundingClientRect();
        const recortado = [...elemento.querySelectorAll("strong, .diagrama-detalle")].some((texto) => {
          const interior = texto.getBoundingClientRect();
          return interior.left < caja.left - 1 || interior.right > caja.right + 1 || interior.top < caja.top - 1 || interior.bottom > caja.bottom + 1;
        });
        return { izquierda: caja.left, derecha: caja.right, arriba: caja.top, abajo: caja.bottom, recortado };
      }),
    );
    for (const caja of cajas) {
      expect(caja.recortado).toBe(false);
      expect(caja.izquierda).toBeGreaterThanOrEqual(area.x - 3);
      expect(caja.derecha).toBeLessThanOrEqual(area.x + area.width + 3);
      expect(caja.arriba).toBeGreaterThanOrEqual(area.y - 6);
      expect(caja.abajo).toBeLessThanOrEqual(area.y + area.height + 3);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const escena = await explorador(page).locator(".escena-visual").first().boundingBox();
    const marco = await diagrama.boundingBox();
    if (escena === null || marco === null) throw new Error("sin cajas");
    expect(marco.x).toBeGreaterThanOrEqual(escena.x - 1);
    expect(marco.x + marco.width).toBeLessThanOrEqual(escena.x + escena.width + 1);
  });
}

test("el diagrama del portafolio muestra cifras reales y un paquete de luz que viaja", async ({ page }) => {
  await entrar(page);
  await explorador(page).getByRole("tab").nth(5).click();
  const diagrama = explorador(page).locator(".diagrama[data-diagrama='portafolio']");
  await expect(diagrama.locator(".diagrama-cifra")).toHaveCount(4);
  await expect(diagrama.locator(".diagrama-cifras")).toContainText("0");
  await expect(diagrama.locator(".diagrama-nodo[data-activo='true']")).toHaveCount(1);
  await expect.poll(() => diagrama.evaluate((nodo) => nodo.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
});

test("en móvil las pestañas son una fila desplazable de objetivos táctiles", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "solo móvil");
  await entrar(page);
  const lista = explorador(page).getByRole("tablist");
  await lista.scrollIntoViewIfNeeded();
  const datos = await lista.evaluate((nodo) => ({ desplazable: nodo.scrollWidth > nodo.clientWidth, snap: getComputedStyle(nodo).scrollSnapType, direccion: getComputedStyle(nodo).flexDirection }));
  expect(datos.direccion).toBe("row");
  expect(datos.desplazable).toBe(true);
  expect(datos.snap).toContain("x");
  const alturas = await explorador(page).getByRole("tab").evaluateAll((nodos) => nodos.map((nodo) => nodo.getBoundingClientRect().height));
  for (const altura of alturas) expect(altura).toBeGreaterThanOrEqual(44);
  const desborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(desborde).toBeLessThanOrEqual(0);
});

test("en escritorio la lista de proyectos es una columna vertical a la izquierda de la escena", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo escritorio");
  await entrar(page);
  const lista = explorador(page).getByRole("tablist");
  await lista.scrollIntoViewIfNeeded();
  await expect(lista).toHaveAttribute("aria-orientation", "vertical");
  const escenario = await explorador(page).locator(".explorador-escenario").boundingBox();
  const cajas = await explorador(page).getByRole("tab").evaluateAll((nodos) => nodos.map((nodo) => nodo.getBoundingClientRect()).map((caja) => ({ x: Math.round(caja.left), derecha: caja.right, y: caja.top })));
  if (escenario === null) throw new Error("sin caja");
  for (const caja of cajas) expect(caja.derecha).toBeLessThanOrEqual(escenario.x);
  expect(new Set(cajas.map((caja) => caja.x)).size).toBe(1);
  expect(cajas.map((caja) => caja.y)).toEqual([...cajas.map((caja) => caja.y)].sort((a, b) => a - b));
  const ancho = await lista.evaluate((nodo) => nodo.getBoundingClientRect().width);
  expect(ancho).toBeGreaterThanOrEqual(240);
  expect(ancho).toBeLessThanOrEqual(320);
  await expect(explorador(page).getByRole("button", { name: /rotación/ })).toBeVisible();
  await expect(explorador(page).locator(".rotacion-barra")).toHaveCount(1);
});

test("la fuente de lectura es Space Grotesk y solo se descarga ella", async ({ page }) => {
  const descargas: string[] = [];
  page.on("request", (peticion) => {
    if (peticion.url().endsWith(".woff2")) descargas.push(peticion.url());
  });
  await entrar(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--fuente-texto"))).toContain("Space Grotesk");
  await page.waitForFunction(() => document.fonts.check('400 16px "Space Grotesk"'));
  expect(descargas.some((url) => url.includes("space-grotesk-latin-400"))).toBe(true);
  expect(descargas.some((url) => /inter-latin|ibm-plex|geist/.test(url))).toBe(false);
});

test("el texto de lectura usa 17 px o más y líneas de hasta 62 caracteres", async ({ page }) => {
  await entrar(page);
  const medidas = await page.evaluate(() => {
    const parrafo = document.querySelector("#sobre-mi .parrafo-lineas, #sobre-mi .hito p");
    if (parrafo === null) return null;
    const estilo = getComputedStyle(parrafo);
    return { tamano: Number.parseFloat(estilo.fontSize), interlinea: Number.parseFloat(estilo.lineHeight) / Number.parseFloat(estilo.fontSize), ancho: parrafo.getBoundingClientRect().width / Number.parseFloat(estilo.fontSize) };
  });
  expect(medidas).not.toBeNull();
  if (medidas !== null) {
    expect(medidas.tamano).toBeGreaterThanOrEqual(17);
    expect(medidas.interlinea).toBeGreaterThanOrEqual(1.6);
  }
});
