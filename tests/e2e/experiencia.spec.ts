import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("los logros completos están cerrados por defecto y se abren bajo demanda", async ({ page }) => {
  await entrar(page);
  const seccion = page.getByRole("region", { name: "Experiencia", exact: true });
  const detalles = seccion.locator("details");
  await expect(detalles).toHaveCount(2);
  await expect(seccion.locator("details[open]")).toHaveCount(0);

  const puesto = seccion.getByRole("article", { name: "Practicante de Desarrollo de Software" });
  const logro = puesto.getByText(/Automatizo documentos e informes/);
  const resumen = puesto.getByText("Ver todos los logros", { exact: true });
  await expect(logro).toBeHidden();
  await resumen.click();
  await expect(puesto.locator("details")).toHaveAttribute("open", "");
  await expect(logro).toBeVisible();
  await resumen.click();
  await expect(logro).toBeHidden();
});

test("seleccionar otra experiencia muestra solo el detalle correspondiente", async ({ page }) => {
  await entrar(page);
  const seccion = page.getByRole("region", { name: "Experiencia", exact: true });
  const pestanas = seccion.getByRole("tablist", { name: "Otras experiencias" });
  await expect(seccion.getByRole("tabpanel")).toContainText("Registro de facturas");

  const academia = pestanas.getByRole("tab", { name: /Academia OMEGA/ });
  await academia.click();
  await expect(academia).toHaveAttribute("aria-selected", "true");
  await expect(seccion.getByRole("tabpanel")).toHaveCount(1);
  await expect(seccion.getByRole("tabpanel", { name: /Academia OMEGA/ })).toContainText("Clases personalizadas");
});

test("en móvil solo la fila de otras experiencias tiene desplazamiento horizontal", async ({ page }, info) => {
  test.skip(info.project.name !== "celular");
  await entrar(page);
  const seccion = page.getByRole("region", { name: "Experiencia", exact: true });
  await seccion.getByText("Ver todos los logros", { exact: true }).first().click();

  const pestanas = seccion.getByRole("tablist");
  const anchoPestanas = await pestanas.evaluate((fila) => fila.scrollWidth - fila.clientWidth);
  expect(anchoPestanas).toBeGreaterThan(0);
  await pestanas.getByRole("tab", { name: /Servicios de eventos/ }).click();
  await expect(seccion.getByRole("tabpanel")).toContainText("Atención al público");

  const desborde = await seccion.evaluate((elemento) => elemento.scrollWidth - elemento.clientWidth);
  expect(desborde).toBeLessThanOrEqual(1);
  const desbordePagina = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(desbordePagina).toBeLessThanOrEqual(1);
});
