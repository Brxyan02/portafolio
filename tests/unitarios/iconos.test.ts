import { describe, expect, it } from "vitest";
import { colorLegible, logosDe, luminancia, varianteInicial } from "../../src/componentes/catalogoIconos.ts";
import { marcas } from "../../src/componentes/marcasTecnologias.ts";
import { grupoTecnologias, herramientasIa, proyectos } from "../../src/datos/contenido.ts";

const nombres = [
  ...grupoTecnologias.flatMap((grupo) => grupo.elementos),
  ...herramientasIa,
  ...proyectos.flatMap((proyecto) => proyecto.tecnologias),
];

describe("iconos de tecnologías", () => {
  it("cada tecnología tiene al menos un icono de marca o genérico", () => {
    for (const nombre of nombres) {
      const logos = logosDe(nombre);
      expect(logos.length, nombre).toBeGreaterThan(0);
      for (const logo of logos) {
        if (logo.tipo === "marca") expect(marcas[logo.clave].ruta.length, nombre).toBeGreaterThan(0);
        else expect(logo.icono.length, nombre).toBeGreaterThan(0);
      }
    }
  });

  it("las marcas tienen ruta y color válidos", () => {
    for (const marca of Object.values(marcas)) {
      expect(marca.ruta.length).toBeGreaterThan(20);
      expect(marca.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it("aclara los colores oscuros y conserva los claros", () => {
    expect(colorLegible("#000000")).toBe("#e8f5ee");
    expect(colorLegible("#181717")).toBe("#e8f5ee");
    expect(colorLegible("#61DAFB")).toBe("#61DAFB");
    expect(luminancia("#ffffff")).toBeCloseTo(1, 2);
  });

  it("elige la variante por el parámetro", () => {
    expect(varianteInicial("?iconos=color")).toBe("color");
    expect(varianteInicial("?iconos=otro")).toBe("mono");
    expect(varianteInicial("")).toBe("mono");
  });
});
