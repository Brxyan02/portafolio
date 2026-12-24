import { describe, expect, it } from "vitest";
import { progresoDeLinea } from "../../src/diseno/desplazamiento.ts";
import { numeroDeSeccion, ordenSecciones, seccionActivaPorCentro } from "../../src/diseno/secciones.ts";
import { opacidadDeRevelado } from "../../src/diseno/revelado.ts";
import { direccionesDeChispas } from "../../src/efectos/chispas.ts";

describe("secciones", () => {
  it("numera en el orden de la página", () => {
    expect(numeroDeSeccion("proyectos")).toBe("01");
    expect(numeroDeSeccion("contacto")).toBe(String(ordenSecciones.length).padStart(2, "0"));
  });

  it("marca como activa la sección que cruza la línea de lectura", () => {
    const cajas = [
      { id: "a", arriba: -800, abajo: 100 },
      { id: "b", arriba: 100, abajo: 900 },
    ];
    expect(seccionActivaPorCentro(cajas, 400)).toBe("b");
    expect(seccionActivaPorCentro(cajas, 50)).toBe("a");
    expect(seccionActivaPorCentro(cajas, 2000)).toBeNull();
  });
});

describe("progreso por desplazamiento", () => {
  it("la línea de tiempo se dibuja entre 0 y 1", () => {
    expect(progresoDeLinea(1000, 900, 900)).toBe(0);
    expect(progresoDeLinea(1000, 40, 900)).toBeCloseTo(0.5, 1);
    expect(progresoDeLinea(1000, -2000, 900)).toBe(1);
    expect(progresoDeLinea(0, 0, 900)).toBe(0);
  });

  it("el párrafo destacado se aclara al subir por la pantalla", () => {
    expect(opacidadDeRevelado(900, 100, 900)).toBe(0.18);
    expect(opacidadDeRevelado(100, 100, 900)).toBe(1);
    const medio = opacidadDeRevelado(650, 100, 900);
    expect(medio).toBeGreaterThan(0.18);
    expect(medio).toBeLessThan(1);
  });
});

describe("efectos pequeños", () => {
  it("las chispas salen repartidas en círculo", () => {
    const angulos = direccionesDeChispas(8);
    expect(angulos).toHaveLength(8);
    expect(angulos[4]).toBeCloseTo(Math.PI);
  });
});
