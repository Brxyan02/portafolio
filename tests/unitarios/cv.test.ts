import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cv } from "../../src/datos/contenido.ts";

const ruta = "public/cv/CV-Brayan-Auccacusi.pdf";

function hayPdftotext(): boolean {
  try {
    execFileSync("pdftotext", ["-v"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

describe("CV en PDF", () => {
  it("pesa menos de 300 KB y su tamaño publicado coincide", () => {
    const bytes = statSync(ruta).size;
    expect(bytes).toBeLessThanOrEqual(300 * 1024);
    expect(cv.tamanoKb).toBe(Math.round(bytes / 1024));
    expect(cv.ruta).toBe("cv/CV-Brayan-Auccacusi.pdf");
  });

  it.skipIf(!hayPdftotext())("tiene texto seleccionable y no incluye correo ni teléfono", () => {
    const texto = execFileSync("pdftotext", ["-layout", ruta, "-"], { encoding: "utf8" });
    expect(texto).toContain("Brayan Carlos Auccacusi Conde");
    expect(texto).toContain("Phinix SAC");
    expect(texto).toContain("ONG AndesSur");
    expect(texto).toContain("Impact Startup Competition UNSA");
    expect(texto).toContain("NASA Space Apps Challenge 2026");
    expect(texto).not.toMatch(/@/);
    expect(texto).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
    expect(texto.replaceAll(/\s/g, "")).not.toMatch(/\d{9}/);
  });

  it.skipIf(!hayPdftotext())("solo el título queda en los metadatos", () => {
    const info = execFileSync("pdfinfo", [ruta], { encoding: "utf8" });
    expect(info).toMatch(/Title:\s+CV Brayan Carlos Auccacusi Conde/);
    expect(info).not.toMatch(/Author:[ \t]+\S/);
    expect(info).not.toMatch(/Producer:[ \t]+\S/);
    expect(info).not.toMatch(/Creator:[ \t]+\S/);
  });
});
