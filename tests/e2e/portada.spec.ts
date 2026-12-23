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
  await expect(menu.getByRole("menuitemradio", { name: "Lo-fi" })).toHaveAttribute("aria-checked", "true");
  await expect(menu.getByRole("menuitemradio", { name: "Lo-fi" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("menuitemradio", { name: "Bloques" })).toBeFocused();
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
  await expect(menu.getByRole("menuitemradio", { name: "Lo-fi" })).toHaveAttribute("aria-checked", "true");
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
