import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("la portada muestra el nombre y el rol", async ({ page }) => {
  await entrar(page);
  await expect(page.getByRole("heading", { level: 1, name: "Brayan Carlos Auccacusi Conde" })).toBeVisible();
  await expect(page.getByText("Desarrollador de software").first()).toBeVisible();
});

test("el contenido principal se puede navegar", async ({ page }) => {
  await entrar(page);
  for (const titulo of ["Proyectos", "Experiencia", "IA agéntica", "Tecnologías", "Hackatones y logros", "Formación y certificaciones", "Sobre mí", "Contacto"]) {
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
  await expect(page.getByRole("button", { name: "Activar sonido" })).toBeVisible();
});

test("con movimiento normal pide entrar y luego muestra el video", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: "Brayan Carlos Auccacusi Conde" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(1);
  await expect(page.getByRole("button", { name: /Silenciar|Activar sonido/ })).toBeVisible();
});

test("Escape también entra", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Silenciar|Activar sonido/ })).toBeVisible();
});

test("con movimiento reducido no hay pantalla de entrada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("no desborda horizontalmente", async ({ page }) => {
  await entrar(page);
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(ancho).toBeLessThanOrEqual(0);
});

test("no publica correo ni teléfono", async ({ page }) => {
  await entrar(page);
  const texto = await page.locator("body").innerText();
  expect(texto).not.toMatch(/\S+@\S+\.\S+/);
  expect(texto).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
});

test("la consola compacta está en la portada y ejecuta un comando", async ({ page }) => {
  await entrar(page);
  const consola = page.locator(".consola-compacta");
  await expect(consola).toBeVisible();
  await consola.getByRole("button", { name: "contacto", exact: true }).click();
  await expect(consola.getByRole("log")).toContainText("GitHub");
  await expect(consola.getByRole("link", { name: /ver sección/ })).toBeVisible();
});

test("el autodemo muestra la salida de proyectos al cargar", async ({ page }) => {
  await entrar(page);
  await expect(page.locator(".consola-compacta .registro")).toHaveCount(1, { timeout: 8000 });
  await expect(page.locator(".consola-compacta .registro")).toContainText("Baratazo");
});

test("con movimiento reducido no hay autodemo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(3500);
  await expect(page.locator(".consola-compacta .registro")).toHaveCount(0);
});

test("el botón Terminal abre el panel completo y Escape lo cierra devolviendo el foco", async ({ page }) => {
  await entrar(page);
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  const boton = page.getByRole("button", { name: /^Terminal/ });
  await boton.focus();
  await boton.press("Enter");
  const dialogo = page.getByRole("dialog", { name: "Terminal" });
  await expect(dialogo).toBeVisible();
  await dialogo.getByRole("textbox", { name: "Escribe un comando" }).fill("ia");
  await page.keyboard.press("Enter");
  await expect(dialogo.getByRole("log")).toContainText("IA agéntica");
  await page.keyboard.press("Escape");
  await expect(dialogo).toHaveCount(0);
  await expect(boton).toBeFocused();
});

test("la terminal completa abre con ` y salta con ir", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "el atajo es de teclado");
  await entrar(page);
  await page.keyboard.press("`");
  const dialogo = page.getByRole("dialog", { name: "Terminal" });
  await expect(dialogo).toBeVisible();
  await page.keyboard.type("ir contacto");
  await page.keyboard.press("Enter");
  await expect(dialogo).toHaveCount(0);
  await expect(page.locator("#contacto")).toBeInViewport();
});

test("el foco queda atrapado en el panel de la terminal", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "el atajo es de teclado");
  await entrar(page);
  await page.keyboard.press("Control+k");
  const dialogo = page.getByRole("dialog", { name: "Terminal" });
  await expect(dialogo).toBeVisible();
  for (let paso = 0; paso < 30; paso += 1) {
    await page.keyboard.press("Tab");
    expect(await dialogo.evaluate((nodo) => nodo.contains(document.activeElement))).toBe(true);
  }
});

test("el gato es decorativo y no quita el foco del botón Entrar", async ({ page }) => {
  await page.goto("/");
  const entrar = page.getByRole("button", { name: "Entrar", exact: true });
  await expect(entrar).toBeFocused();
  const gato = page.locator(".gato");
  await expect(gato).toHaveAttribute("aria-hidden", "true");
  await gato.click();
  await expect(page.locator(".gato-corazon")).toHaveCount(1);
  await expect(entrar).toBeFocused();
  await expect(page.locator(".gato-corazon")).toHaveCount(0, { timeout: 3000 });
});

test("el botón de sonido alterna y recuerda la preferencia", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("portafolio:sonido", "0");
  });
  await entrar(page);
  const boton = page.getByRole("button", { name: "Activar sonido" });
  await expect(boton).toHaveAttribute("aria-pressed", "false");
  await boton.click();
  await expect(page.getByRole("button", { name: "Silenciar" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => window.localStorage.getItem("portafolio:sonido"))).toBe("1");
  await page.getByRole("button", { name: "Silenciar" }).click();
  await expect(page.getByRole("button", { name: "Activar sonido" })).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => window.localStorage.getItem("portafolio:sonido"))).toBe("0");
});

test("la apertura de la entrada no deja capas ni quita el contenido", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.locator(".entrada")).toHaveAttribute("data-fase", "apertura");
  await expect(page.locator(".entrada")).toHaveCount(0, { timeout: 3500 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("el menú de música elige pista, la recuerda y Escape lo cierra", async ({ page }) => {
  await entrar(page);
  const abrir = page.getByRole("button", { name: "Elegir música" });
  await abrir.click();
  const menu = page.getByRole("menu", { name: "Música" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitemradio")).toHaveCount(10);
  await expect(menu.getByRole("menuitemradio", { name: "Noche" })).toHaveAttribute("aria-checked", "true");
  await expect(menu.getByRole("menuitemradio", { name: "Noche" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("menuitemradio", { name: "Bosque" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(menu.getByRole("menuitemradio", { name: "Synthwave" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu.getByRole("menuitemradio", { name: "Synthwave" })).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate(() => window.localStorage.getItem("portafolio:pista"))).toBe("synthwave");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(abrir).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Elegir música" }).click();
  await expect(page.getByRole("menuitemradio", { name: "Synthwave" })).toHaveAttribute("aria-checked", "true");
});

test("con movimiento reducido el menú de música funciona sin música automática", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Elegir música" }).click();
  const menu = page.getByRole("menu", { name: "Música" });
  await menu.getByRole("menuitemradio", { name: "Minimal tech" }).click();
  await expect(menu.getByRole("menuitemradio", { name: "Minimal tech" })).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("video")).toHaveCount(0);
});

test("los chips de tecnologías muestran su texto junto al icono", async ({ page }) => {
  await entrar(page);
  const fichas = page.locator("#tecnologias .rejilla-tecnologias .ficha");
  await expect(fichas.first()).toBeAttached();
  for (const nombre of ["JavaScript", "PostgreSQL", "Scrum", "Git y GitHub"]) {
    const ficha = fichas.filter({ hasText: nombre }).first();
    await expect(ficha).toContainText(nombre);
    await expect(ficha.locator("svg").first()).toBeAttached();
  }
});

test("las pistas relajantes aparecen en orden, se eligen y se recuerdan", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: "Elegir música" }).click();
  const menu = page.getByRole("menu", { name: "Música" });
  const nombres = await menu.getByRole("menuitemradio").allTextContents();
  expect(nombres.map((nombre) => nombre.trim())).toEqual(["Videojuego", "Ambiental", "Synthwave", "Lo-fi", "Bloques", "Noche", "Bosque", "Océano", "Minimal tech", "Sin música"]);
  await expect(menu.getByRole("menuitemradio", { name: "Noche" })).toHaveAttribute("aria-checked", "true");
  await expect(menu.getByRole("menuitemcheckbox")).toHaveCount(1);
  for (const [etiqueta, id] of [["Bloques", "bloques"], ["Noche", "noche"], ["Bosque", "bosque"], ["Océano", "oceano"]] as const) {
    await menu.getByRole("menuitemradio", { name: etiqueta }).click();
    await expect(menu.getByRole("menuitemradio", { name: etiqueta })).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate(() => window.localStorage.getItem("portafolio:pista"))).toBe(id);
  }
  await page.reload();
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.getByRole("button", { name: "Elegir música" }).click();
  await expect(page.getByRole("menuitemradio", { name: "Océano" })).toHaveAttribute("aria-checked", "true");
});

test("el menú de música se puede recorrer con el teclado de la primera a la última opción", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: "Elegir música" }).click();
  const menu = page.getByRole("menu", { name: "Música" });
  await page.keyboard.press("End");
  await expect(menu.getByRole("menuitemradio", { name: "Sin música" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(menu.getByRole("menuitemradio", { name: "Minimal tech" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(menu.getByRole("menuitemradio", { name: "Océano" })).toBeFocused();
});

test("las secciones siguen el orden pensado para el reclutador", async ({ page }) => {
  await entrar(page);
  const titulos = await page.locator("main h2").evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute("aria-label")));
  expect(titulos).toEqual([
    "Proyectos",
    "Experiencia",
    "IA agéntica",
    "Tecnologías",
    "Hackatones y logros",
    "Formación y certificaciones",
    "Sobre mí",
    "Contacto",
  ]);
  const ids = await page.locator("main > section").evaluateAll((nodos) => nodos.map((nodo) => nodo.id));
  expect(ids).toEqual(["inicio", "proyectos", "experiencia", "ia", "tecnologias", "hackatones", "formacion", "sobre-mi", "contacto"]);
});

test("el encabezado enlaza las secciones en el mismo orden", async ({ page }) => {
  await entrar(page);
  const destinos = await page.locator("nav[aria-label='Principal'] a").evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute("href")));
  expect(destinos).toEqual(["#proyectos", "#experiencia", "#ia", "#tecnologias", "#hackatones", "#sobre-mi", "#contacto"]);
});

test("la portada trae resumen concreto, tres cifras y los botones previstos", async ({ page }) => {
  await entrar(page);
  const portada = page.locator("#inicio");
  await expect(portada.getByText(/Estudiante de 3\.er año de Ingeniería de Sistemas/)).toBeVisible();
  await expect(portada.locator(".dato-clave")).toHaveCount(3);
  await expect(portada.locator(".dato-clave").first()).toContainText("1.er puesto");
  await expect(portada.getByRole("link", { name: "Ver proyectos" })).toHaveAttribute("href", "#proyectos");
  await expect(portada.getByRole("link", { name: /GitHub/ })).toBeVisible();
  await expect(portada.getByRole("link", { name: /LinkedIn/ })).toBeVisible();
});

test("el botón de CV descarga el PDF desde la portada y desde Contacto", async ({ page }) => {
  await entrar(page);
  const enlaces = page.getByRole("link", { name: /Descargar CV en PDF, \d+ KB/ });
  await expect(enlaces).toHaveCount(2);
  for (const posicion of [0, 1]) {
    await expect(enlaces.nth(posicion)).toHaveAttribute("href", /cv\/CV-Brayan-Auccacusi\.pdf$/);
    await expect(enlaces.nth(posicion)).toHaveAttribute("download", "");
  }
  const respuesta = await page.request.get((await enlaces.first().getAttribute("href")) ?? "");
  expect(respuesta.status()).toBe(200);
  expect(respuesta.headers()["content-type"]).toContain("pdf");
});

test("la marca del encabezado es una insignia SVG accesible y el favicon es SVG", async ({ page }) => {
  await entrar(page);
  const marca = page.getByRole("link", { name: "Brayan Carlos, inicio" });
  await expect(marca).toHaveAttribute("href", "#inicio");
  await expect(marca.locator("svg.logo-marca-svg")).toHaveAttribute("aria-hidden", "true");
  await expect(marca.locator(".logo-cursor")).toHaveCount(1);
  await expect(page.locator("link[rel='icon'][type='image/svg+xml']")).toHaveAttribute("href", /favicon\.svg$/);
  const svg = await page.request.get("/favicon.svg");
  expect(svg.status()).toBe(200);
});

test("los títulos de sección usan prefijo de terminal y conservan su nombre accesible", async ({ page }) => {
  await entrar(page);
  const titulo = page.getByRole("heading", { level: 2, name: "Proyectos" });
  await expect(titulo.locator(".prefijo-terminal")).toHaveText("~/");
  await expect(titulo.locator(".prefijo-terminal")).toHaveAttribute("aria-hidden", "true");
  await expect(titulo.locator(".decodificado")).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("heading", { level: 2, name: "IA agéntica" }).locator(".prefijo-terminal")).toHaveText("> ");
});

test("el texto decodificado termina siempre en el texto real", async ({ page }) => {
  await entrar(page);
  await page.locator("#proyectos").scrollIntoViewIfNeeded();
  await expect(page.locator("#proyectos-titulo .decodificado")).toHaveText("proyectos", { timeout: 3000 });
});

test("el glitch del nombre tiene copias decorativas ocultas y no tiene bucle", async ({ page }) => {
  await entrar(page);
  const copias = page.locator("#titulo-portada .glitch-copia");
  await expect(copias).toHaveCount(4);
  for (const posicion of [0, 1, 2, 3]) await expect(copias.nth(posicion)).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("heading", { level: 1, name: "Brayan Carlos Auccacusi Conde" })).toBeVisible();
  const infinito = await page.evaluate(() => document.getAnimations().filter((animacion) => animacion.effect?.getComputedTiming().iterations === Infinity && (animacion as CSSAnimation).animationName.includes("glitch")).length);
  expect(infinito).toBe(0);
});

test("con movimiento reducido no hay ráfagas de glitch ni animaciones del logo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(600);
  const activas = await page.evaluate(() => document.getAnimations().filter((animacion) => (animacion as CSSAnimation).animationName.includes("glitch") || (animacion as CSSAnimation).animationName.includes("parpadeo")).length);
  expect(activas).toBe(0);
  await expect(page.locator("#proyectos-titulo .decodificado")).toHaveText("proyectos");
});

test("las palabras clave se resaltan con una marca", async ({ page }) => {
  await entrar(page);
  expect(await page.locator("#inicio .marca-clave").count()).toBeGreaterThanOrEqual(2);
  await expect(page.locator("#ia .marca-clave").first()).toBeAttached();
  expect(await page.locator("body").innerText()).not.toContain("**");
});

test("nombra a Phinix SAC y a la ONG AndesSur sin datos privados", async ({ page }) => {
  await entrar(page);
  const texto = await page.locator("main").innerText();
  expect(texto).toContain("Phinix SAC");
  expect(texto).toContain("ONG AndesSur");
  expect(texto).toContain("Código y datos privados por contrato");
});

test("los proyectos muestran problema, qué hace, estado y enlaces", async ({ page }) => {
  await entrar(page);
  const tarjetas = page.locator("#proyectos article");
  await expect(tarjetas).toHaveCount(6);
  await expect(tarjetas.nth(0).getByRole("heading", { level: 3, name: "Baratazo" })).toBeAttached();
  await expect(tarjetas.nth(1).getByRole("heading", { level: 3, name: "Lector Filósofo" })).toBeAttached();
  await expect(tarjetas.nth(2).getByRole("heading", { level: 3, name: "AstroTwin" })).toBeAttached();
  await expect(tarjetas.nth(3).getByRole("heading", { level: 3, name: "ONG AndesSur" })).toBeAttached();
  await expect(tarjetas.nth(4).getByRole("heading", { level: 3, name: "Phinix SAC" })).toBeAttached();
  await expect(tarjetas.nth(5).getByRole("heading", { level: 3, name: "Este portafolio" })).toBeAttached();
  for (const posicion of [0, 1, 2, 3, 4, 5]) {
    await expect(tarjetas.nth(posicion).getByRole("heading", { level: 4, name: "Problema que resuelve" })).toBeAttached();
    await expect(tarjetas.nth(posicion).getByRole("heading", { level: 4, name: "Qué hace" })).toBeAttached();
  }
  await expect(tarjetas.nth(0).getByRole("link", { name: /Ver demo/ })).toHaveAttribute("href", "https://pos-hzue.onrender.com");
  await expect(tarjetas.nth(0)).toContainText("puede tardar en despertar");
  await expect(tarjetas.nth(0)).toContainText("133 pruebas automáticas");
  await expect(tarjetas.nth(1).getByRole("link", { name: /Repositorio/ })).toHaveAttribute("href", "https://github.com/Brxyan02/lector-filosofo");
  await expect(tarjetas.nth(2).getByRole("link", { name: /Ver AstroTwin en vivo/ })).toHaveAttribute("href", "https://spacezzz.vercel.app/");
  await expect(tarjetas.nth(2)).toContainText("Mi rol:");
  await expect(tarjetas.nth(2)).toContainText("Sample data");
  await expect(tarjetas.nth(3).getByRole("link", { name: /Ver sitio/ })).toHaveAttribute("href", "https://andessur.vercel.app/");
  await expect(tarjetas.nth(3).getByRole("link", { name: /Repositorio/ })).toHaveCount(0);
  await expect(tarjetas.nth(4).getByRole("link")).toHaveCount(0);
  await expect(tarjetas.nth(5).getByRole("link", { name: /Repositorio/ })).toHaveAttribute("href", "https://github.com/Brxyan02/portafolio");
  await expect(page.getByRole("link", { name: /Más proyectos en GitHub/ })).toHaveAttribute("href", "https://github.com/Brxyan02?tab=repositories");
});

test("las tarjetas de proyectos muestran una ilustración mientras no haya capturas", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#proyectos .ilustracion-svg")).toHaveCount(5);
});

test("todos los enlaces externos abren con noopener", async ({ page }) => {
  await entrar(page);
  const enlaces = page.locator("main a[target='_blank']");
  expect(await enlaces.count()).toBeGreaterThan(8);
  const relaciones = await enlaces.evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute("rel") ?? ""));
  expect(relaciones.filter((rel) => !rel.includes("noopener"))).toEqual([]);
});

test("las otras experiencias se despliegan y son accesibles", async ({ page }) => {
  await entrar(page);
  const detalle = page.locator("#experiencia details.otras");
  await expect(detalle).not.toHaveAttribute("open", "");
  await detalle.getByText("Otras experiencias").click();
  await expect(detalle).toHaveAttribute("open", "");
  await expect(detalle).toContainText("Academia OMEGA");
  await expect(detalle).toContainText("Imprenta Maribel");
  await expect(page.locator("#experiencia")).toContainText("Enseñar me enseñó a comunicar claro");
  await expect(page.locator("#experiencia")).toContainText("Phinix SAC");
});

test("la IA agéntica tiene cuatro bloques y el flujo de cuatro pasos", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#ia article")).toHaveCount(4);
  await expect(page.locator("#ia .flujo-paso")).toHaveCount(4);
  await expect(page.locator("#ia")).toContainText("De escribir código a dirigir agentes");
  await expect(page.locator("#ia")).toContainText("Si algo falla, vuelve al agente");
});

test("el primer puesto del ISC es la primera tarjeta de logros y trae la foto del equipo", async ({ page }) => {
  await entrar(page);
  const primera = page.locator("#hackatones .logro").first();
  await expect(primera).toContainText("1.er puesto");
  await expect(primera).toContainText("Impact Startup Competition UNSA 2027");
  await expect(primera).toContainText("ReVerde Amazonía");
  await expect(primera).toContainText("Kit ≈ S/ 385 (estimado)");
  const foto = primera.getByRole("img", { name: "Afiche de Impact Startup Competition UNSA: primer puesto de Technovita en la final local" });
  await expect(foto).toHaveAttribute("loading", "lazy");
  await expect(foto).toHaveAttribute("width", "800");
  await expect(foto).toHaveAttribute("height", "1000");
  await expect(foto).toHaveAttribute("src", /hackaton-isc-primer-puesto\.webp$/);
  const astro = page.locator("#hackatones .logro").nth(1);
  await expect(astro).toContainText("NASA Space Apps Challenge 2026");
  await expect(astro).toContainText("AstroTwin");
  await expect(astro).toContainText("Certificado de participación · resultados pendientes");
  await expect(astro).toContainText("Coordinación ágil");
  await expect(astro.getByRole("link", { name: /Ver AstroTwin en vivo/ })).toHaveAttribute("href", "https://spacezzz.vercel.app/");
  await expect(astro.getByRole("link", { name: "Ver el proyecto completo" })).toHaveAttribute("href", "#proyecto-astrotwin");
  expect(await page.locator("body").innerHTML()).not.toContain("lnkd.in");
  await expect(page.locator("#hackatones")).not.toContainText("Hackatón NASA");
  await expect(page.locator("#hackatones")).toContainText("Hackathon BIM + IA UNSA 2026");
});

test("la formación incluye congresos y foros", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#formacion")).toContainText("CIIS 2025");
  await expect(page.locator("#formacion")).toContainText("Foro de Desarrollo Económico");
});

test("sobre mí tiene tres bloques y una línea de tiempo", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#sobre-mi article")).toHaveCount(3);
  await expect(page.locator("#sobre-mi .etapa")).toHaveCount(6);
  await expect(page.locator("#sobre-mi")).toContainText("Inglés");
});

test("la consola refleja el nuevo contenido de proyectos y hackatones", async ({ page }) => {
  await entrar(page);
  const consola = page.locator(".consola-compacta");
  await consola.getByRole("button", { name: "hackatones", exact: true }).click();
  await expect(consola.getByRole("log")).toContainText("1.er puesto");
  await consola.getByRole("button", { name: "experiencia", exact: true }).click();
  await expect(consola.getByRole("log")).toContainText("Phinix SAC");
});

test("la terminal completa abre el sexto proyecto con proyecto 6", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "el atajo es de teclado");
  await entrar(page);
  await page.keyboard.press("`");
  const dialogo = page.getByRole("dialog", { name: "Terminal" });
  await page.keyboard.type("proyecto 6");
  await page.keyboard.press("Enter");
  await expect(dialogo.getByRole("log")).toContainText("Este portafolio");
});

test("con movimiento reducido las tarjetas de proyectos no se mueven al pasar el puntero", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "el puntero es de escritorio");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const tarjeta = page.locator("#proyectos .tarjeta-proyecto").first();
  await tarjeta.scrollIntoViewIfNeeded();
  const caja = await tarjeta.boundingBox();
  if (caja === null) throw new Error("sin caja");
  await page.mouse.move(caja.x + caja.width * 0.9, caja.y + caja.height * 0.2);
  await page.waitForTimeout(300);
  const transformacion = await tarjeta.evaluate((nodo) => getComputedStyle(nodo).transform);
  expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(transformacion);
});

test("con movimiento normal la tarjeta se inclina un poco al pasar el puntero", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "el puntero es de escritorio");
  await entrar(page);
  const tarjeta = page.locator("#proyectos .tarjeta-proyecto").nth(1);
  await tarjeta.scrollIntoViewIfNeeded();
  const caja = await tarjeta.boundingBox();
  if (caja === null) throw new Error("sin caja");
  await page.mouse.move(caja.x + caja.width * 0.9, caja.y + caja.height * 0.2);
  await expect.poll(async () => tarjeta.evaluate((nodo) => getComputedStyle(nodo).transform)).not.toBe("none");
});

test("la galería de AstroTwin cambia de captura con los botones y el teclado", async ({ page }) => {
  await entrar(page);
  const galeria = page.locator("#hackatones").getByRole("group", { name: "Capturas de AstroTwin" });
  await galeria.scrollIntoViewIfNeeded();
  const principal = galeria.locator(".galeria-imagen:not([inert])");
  await expect(principal).toHaveAttribute("alt", "AstroTwin: monitor de signos vitales de un astronauta con silueta 3D");
  await expect(principal).toHaveAttribute("width", "1400");
  await expect(principal).toHaveAttribute("height", "646");
  await expect(principal).toHaveAttribute("loading", "lazy");
  await galeria.getByRole("button", { name: "Captura siguiente" }).click();
  await expect(galeria.locator(".galeria-imagen:not([inert])")).toHaveAttribute("alt", "AstroTwin: panel con datos completos de sueño, ejercicio, hidratación, radiación y análisis de sangre");
  await galeria.getByRole("button", { name: "Ver captura 3 de 3" }).click();
  await expect(galeria.locator(".galeria-imagen:not([inert])")).toHaveAttribute("alt", "AstroTwin: plan del día con tareas, puntos y racha");
  await galeria.getByRole("button", { name: "Captura anterior" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(galeria.locator(".galeria-imagen:not([inert])")).toHaveAttribute("alt", "AstroTwin: monitor de signos vitales de un astronauta con silueta 3D");
  await expect(galeria.getByRole("button", { name: "Ver captura 1 de 3" })).toHaveAttribute("aria-current", "true");
});

test("la captura se amplía en un diálogo con foco atrapado y Escape devuelve el foco", async ({ page }, info) => {
  await entrar(page);
  const galeria = page.locator("#proyectos").getByRole("group", { name: "Capturas de AstroTwin" });
  await galeria.scrollIntoViewIfNeeded();
  const ampliar = galeria.getByRole("button", { name: "Ampliar captura 1 de 3" });
  await ampliar.focus();
  await ampliar.press("Enter");
  const visor = page.getByRole("dialog", { name: "Captura ampliada de AstroTwin" });
  await expect(visor).toBeVisible();
  for (let paso = 0; paso < 8; paso += 1) {
    await page.keyboard.press("Tab");
    expect(await visor.evaluate((nodo) => nodo.contains(document.activeElement))).toBe(true);
  }
  if (info.project.name === "escritorio") {
    await page.keyboard.press("ArrowRight");
    await expect(visor.getByRole("img")).toHaveAttribute("alt", /panel con datos completos/);
  }
  await page.keyboard.press("Escape");
  await expect(visor).toHaveCount(0);
  await expect(galeria.getByRole("button", { name: /^Ampliar captura/ })).toBeFocused();
});

test("el visor ampliado también se cierra con su botón", async ({ page }) => {
  await entrar(page);
  const galeria = page.locator("#proyectos").getByRole("group", { name: "Capturas de AstroTwin" });
  await galeria.scrollIntoViewIfNeeded();
  await galeria.getByRole("button", { name: "Ampliar captura 1 de 3" }).click();
  const visor = page.getByRole("dialog", { name: "Captura ampliada de AstroTwin" });
  await visor.getByRole("button", { name: "Cerrar" }).click();
  await expect(visor).toHaveCount(0);
});

test("la portada ordena cifras y botones sin solaparse", async ({ page }, info) => {
  await entrar(page);
  const cajas = await page.evaluate(() => {
    const caja = (selector: string) => [...document.querySelectorAll(selector)].map((nodo) => nodo.getBoundingClientRect().toJSON() as { top: number; bottom: number; left: number; right: number });
    return { chips: caja(".datos-clave .dato-clave"), botones: caja(".acciones-portada .boton"), flotante: caja(".boton-flotante"), consola: caja(".consola-compacta"), alto: innerHeight };
  });
  expect(new Set(cajas.chips.map((chip) => Math.round(chip.top))).size).toBe(1);
  for (let i = 1; i < cajas.chips.length; i += 1) expect(cajas.chips[i]?.left ?? 0).toBeGreaterThanOrEqual(cajas.chips[i - 1]?.right ?? 0);
  if (info.project.name === "escritorio") {
    expect(new Set(cajas.botones.map((boton) => Math.round(boton.top))).size).toBe(1);
    expect(Math.max(...cajas.botones.map((boton) => boton.bottom))).toBeLessThan(cajas.alto);
    const flotante = cajas.flotante[0];
    for (const boton of cajas.botones) expect(flotante !== undefined && flotante.top < boton.bottom && flotante.bottom > boton.top && flotante.left < boton.right && flotante.right > boton.left).toBe(false);
  }
  await expect(page.getByRole("link", { name: /Descargar CV en PDF/ }).first()).toBeAttached();
  await expect(page.getByRole("link", { name: "GitHub (se abre en una pestaña nueva)" }).first()).toBeAttached();
});

test("el idle no se pide en el primer 30 % de la entrada", async ({ page }) => {
  const peticiones: string[] = [];
  page.on("request", (peticion) => {
    if (/idle\.(webm|mp4)/.test(peticion.url())) peticiones.push(peticion.url());
  });
  await entrar(page);
  const entrada = page.locator("video").first();
  await expect(entrada).toHaveCount(1);
  await page.waitForFunction(() => {
    const medio = document.querySelector("video");
    return medio !== null && medio.duration > 0 && medio.currentTime / medio.duration > 0.05;
  });
  const progreso = await entrada.evaluate((medio: HTMLVideoElement) => medio.currentTime / medio.duration);
  expect(progreso).toBeLessThan(0.3);
  expect(peticiones).toHaveLength(0);
});

test("al terminar la entrada aparece el idle en bucle con fundido", async ({ page }) => {
  const errores: string[] = [];
  page.on("console", (mensaje) => {
    if (mensaje.type() === "error") errores.push(mensaje.text());
  });
  await entrar(page);
  await page.locator("video").first().evaluate((medio: HTMLVideoElement) => {
    medio.dispatchEvent(new Event("ended"));
  });
  const idle = page.locator("video.escenario-idle");
  await expect(idle).toHaveCount(1);
  await expect(idle).toHaveJSProperty("muted", true);
  await expect(idle).toHaveJSProperty("loop", true);
  await expect(idle).toHaveAttribute("aria-hidden", "true");
  await expect(idle).toHaveCSS("opacity", "1", { timeout: 10000 });
  expect(errores).toEqual([]);
});

test("con movimiento reducido no existe el idle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("video.escenario-idle")).toHaveCount(0);
});
