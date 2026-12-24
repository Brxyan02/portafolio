import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

function explorador(page: Page) {
  return page.locator("#proyectos");
}

test("Baratazo muestra su galería real y cambia con el teclado", async ({ page }) => {
  await entrar(page);
  await explorador(page).getByRole("tab", { name: /Baratazo/ }).click();
  const galeria = explorador(page).getByRole("group", { name: "Capturas de Baratazo" });
  await galeria.scrollIntoViewIfNeeded();
  await expect(galeria.locator(".galeria-miniatura")).toHaveCount(7);
  await expect(galeria.locator(".galeria-miniatura").first()).toHaveAttribute("aria-current", "true");
  await expect(galeria.locator(".galeria-miniatura").first().locator(".galeria-play")).toHaveCount(1);
  await galeria.locator(".galeria-miniatura").first().focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(galeria.locator(".galeria-miniatura").nth(2)).toHaveAttribute("aria-current", "true");
  await expect(galeria.locator("img[alt*='descuento']")).toHaveCount(1);
  await galeria.getByRole("button", { name: "Ampliar captura 3 de 7" }).click();
  const visor = page.getByRole("dialog", { name: "Captura ampliada de Baratazo" });
  await expect(visor).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(visor).toHaveCount(0);
});

test("Lector Filósofo muestra sus capturas de móvil, el APK de la release y un video que no se descarga antes de pulsar", async ({ page }) => {
  const peticionesVideo: string[] = [];
  page.on("request", (peticion) => {
    if (peticion.url().endsWith(".mp4")) peticionesVideo.push(peticion.url());
  });
  await entrar(page);
  const panel = explorador(page).getByRole("tabpanel");
  const galeria = panel.getByRole("group", { name: "Capturas de Lector Filósofo" });
  await galeria.scrollIntoViewIfNeeded();
  await expect(galeria.getByRole("button", { name: /Ver captura/ })).toHaveCount(4);
  await expect(galeria.getByRole("button", { name: /Ampliar captura/ })).toHaveCount(1);
  await expect(panel.getByRole("link", { name: "Descargar APK" })).toHaveAttribute("href", /\/releases\/download\/v0\.1\.0\/lector-filosofo\.apk$/);
  await expect(panel).toContainText("36,5 MB");
  expect(peticionesVideo).toHaveLength(0);
  await panel.getByRole("button", { name: "Ver video", exact: true }).click();
  const dialogo = page.getByRole("dialog", { name: /Lector Filósofo en el celular/ });
  await expect(dialogo).toBeVisible();
  const reproductor = dialogo.locator("video");
  await expect(reproductor).toHaveAttribute("preload", "none");
  await expect(reproductor).toHaveAttribute("controls", "");
  await expect(reproductor).toHaveAttribute("poster", /lector-demo-poster\.webp$/);
  expect(await reproductor.evaluate((nodo: HTMLVideoElement) => nodo.autoplay)).toBe(false);
  await page.waitForTimeout(800);
  expect(peticionesVideo).toHaveLength(0);
  await page.keyboard.press("Escape");
  await expect(dialogo).toHaveCount(0);
});

test("el video de Baratazo es un fragmento autoalojado con enlace al completo en GitHub", async ({ page }) => {
  await entrar(page);
  await explorador(page).getByRole("tab", { name: /Baratazo/ }).click();
  const panel = explorador(page).getByRole("tabpanel");
  await panel.getByRole("button", { name: "Ver video de la demo" }).scrollIntoViewIfNeeded();
  await panel.getByRole("button", { name: "Ver video de la demo" }).click();
  const dialogo = page.getByRole("dialog", { name: /Baratazo: una venta/ });
  await expect(dialogo.locator("video source[type='video/mp4']")).toHaveAttribute("src", /baratazo-demo\.mp4$/);
  await expect(dialogo.getByRole("link", { name: /video completo/ })).toHaveAttribute("href", "https://github.com/Brxyan02/POS/blob/main/docs/video/baratazo-demo.mp4");
});

test("AndesSur muestra capturas reales de su sitio público y de su CMS", async ({ page }) => {
  await entrar(page);
  await explorador(page).getByRole("tab").nth(3).click();
  const galeria = explorador(page).getByRole("group", { name: "Capturas de ONG AndesSur" });
  await galeria.scrollIntoViewIfNeeded();
  await expect(galeria.locator(".galeria-miniatura")).toHaveCount(7);
  await expect(explorador(page).getByRole("link", { name: "Ver sitio" })).toHaveAttribute("href", "https://andessur.vercel.app/");
  await expect(explorador(page)).not.toContainText("panel de administración con datos");
});

test("la rotación se detiene mientras el visor ampliado está abierto", async ({ page }) => {
  await page.clock.install();
  await entrar(page);
  const galeria = explorador(page).getByRole("group", { name: "Capturas de Lector Filósofo" });
  await galeria.scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2);
  await galeria.getByRole("button", { name: "Ampliar captura 1 de 4" }).click();
  await expect(page.getByRole("dialog", { name: "Captura ampliada de Lector Filósofo" })).toBeVisible();
  await page.clock.runFor(25000);
  await expect(page.getByRole("dialog", { name: "Captura ampliada de Lector Filósofo" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(explorador(page).getByRole("tab").first()).toHaveAttribute("aria-selected", "true");
});
