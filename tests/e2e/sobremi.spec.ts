import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

async function irASobreMi(page: Page) {
  await entrar(page);
  await page.locator("#sobre-mi").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const seccion = document.querySelector("#sobre-mi");
    if (seccion === null) return;
    window.scrollTo({ top: window.scrollY + seccion.getBoundingClientRect().top - 72, behavior: "instant" });
  });
}

test("sobre mí en escritorio: lead, línea de tiempo y detalle caben juntos en 1440 x 900", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo escritorio");
  await page.setViewportSize({ width: 1440, height: 900 });
  await irASobreMi(page);
  const lead = page.locator("#sobre-mi .parrafo-lineas");
  const tiempo = page.locator("#sobre-mi .hitos");
  const detalle = page.locator("#sobre-mi .leer-mas");
  const cajas = await Promise.all([lead.boundingBox(), tiempo.boundingBox(), detalle.boundingBox()]);
  for (const caja of cajas) {
    expect(caja).not.toBeNull();
    if (caja === null) continue;
    expect(caja.y).toBeGreaterThanOrEqual(0);
    expect(caja.y + caja.height).toBeLessThanOrEqual(900);
  }
  const [cajaLead, cajaTiempo] = cajas;
  if (cajaLead !== null && cajaTiempo !== null) expect(cajaTiempo.x).toBeGreaterThan(cajaLead.x + cajaLead.width);
  await expect(detalle).toHaveAttribute("open", "");
  expect(await lead.evaluate((nodo) => Number.parseFloat(getComputedStyle(nodo).fontSize))).toBeLessThanOrEqual(21);
  expect(await page.locator("#sobre-mi .leer-mas-cuerpo p").first().evaluate((nodo) => Number.parseFloat(getComputedStyle(nodo).fontSize))).toBeGreaterThanOrEqual(17);
});

test("sobre mí en escritorio: el panel de detalle se recorre con teclado y mantiene foco visible", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "solo escritorio");
  await page.setViewportSize({ width: 1440, height: 900 });
  await irASobreMi(page);
  const panel = page.locator("#sobre-mi .leer-mas-cuerpo");
  await expect(panel).toHaveAttribute("tabindex", "0");
  await page.locator("#sobre-mi .leer-mas > summary").focus();
  await page.keyboard.press("Tab");
  await expect(panel).toBeFocused();
  expect(await panel.evaluate((nodo) => getComputedStyle(nodo).outlineStyle)).toBe("solid");
  await page.locator("#sobre-mi .leer-mas > summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#sobre-mi .leer-mas")).not.toHaveAttribute("open", "");
});

test("sobre mí en 390 px se apila sin desbordes y con Leer más colapsado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await irASobreMi(page);
  const lead = await page.locator("#sobre-mi .parrafo-lineas").boundingBox();
  const tiempo = await page.locator("#sobre-mi .hitos").boundingBox();
  const detalle = await page.locator("#sobre-mi .leer-mas").boundingBox();
  expect(lead).not.toBeNull();
  expect(tiempo).not.toBeNull();
  expect(detalle).not.toBeNull();
  if (lead !== null && tiempo !== null && detalle !== null) {
    expect(tiempo.y).toBeGreaterThan(lead.y + lead.height);
    expect(detalle.y).toBeGreaterThan(tiempo.y + tiempo.height);
  }
  await expect(page.locator("#sobre-mi .leer-mas")).not.toHaveAttribute("open", "");
  const desbordes = await page.evaluate(() => {
    const raiz = document.documentElement;
    const fuera = Array.from(document.querySelectorAll("#sobre-mi *")).filter((nodo) => nodo.getBoundingClientRect().right > raiz.clientWidth + 1);
    return { pagina: raiz.scrollWidth - raiz.clientWidth, fuera: fuera.length };
  });
  expect(desbordes.pagina).toBeLessThanOrEqual(0);
  expect(desbordes.fuera).toBe(0);
});

test("sobre mí con movimiento reducido muestra todo sin animaciones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#sobre-mi").scrollIntoViewIfNeeded();
  await expect(page.locator("#sobre-mi .hito[data-encendida='true']")).toHaveCount(6);
  expect(await page.locator("#sobre-mi .parrafo-lineas").evaluate((nodo) => getComputedStyle(nodo).opacity)).toBe("1");
});
