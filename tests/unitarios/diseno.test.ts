import { describe, expect, it } from "vitest";
import { progresoDeLinea, progresoHorizontal } from "../../src/diseno/desplazamiento.ts";
import { numeroDeSeccion, ordenSecciones, seccionActivaPorCentro } from "../../src/diseno/secciones.ts";
import { opacidadDeRevelado } from "../../src/diseno/revelado.ts";
import { velocidadDeMarquesina } from "../../src/diseno/velocidadMarquesina.ts";
import { varianteDeBusqueda } from "../../src/diseno/variante.ts";
import { direccionesDeChispas } from "../../src/efectos/chispas.ts";
import { desplazamientoDeCapa, generarEstrellas, sombrasDeCapa } from "../../src/efectos/estrellas.ts";

describe("versión del diseño", () => {
  it("usa a por defecto y acepta b y c", () => {
    expect(varianteDeBusqueda("")).toBe("a");
    expect(varianteDeBusqueda("?diseno=b")).toBe("b");
    expect(varianteDeBusqueda("?diseno=C")).toBe("c");
    expect(varianteDeBusqueda("?diseno=zzz")).toBe("a");
  });
});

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

  it("el carril horizontal avanza mientras la sección está fijada", () => {
    expect(progresoHorizontal(0, 3000, 1000)).toBe(0);
    expect(progresoHorizontal(-1000, 3000, 1000)).toBe(0.5);
    expect(progresoHorizontal(-5000, 3000, 1000)).toBe(1);
    expect(progresoHorizontal(0, 800, 1000)).toBe(0);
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
  it("la marquesina acelera con el desplazamiento pero con tope", () => {
    expect(velocidadDeMarquesina(60, 0, 0.016)).toBe(60);
    expect(velocidadDeMarquesina(60, 100, 0.016)).toBeGreaterThan(60);
    expect(velocidadDeMarquesina(60, 100000, 0.016)).toBe(960);
  });

  it("las chispas salen repartidas en círculo", () => {
    const angulos = direccionesDeChispas(8);
    expect(angulos).toHaveLength(8);
    expect(angulos[4]).toBeCloseTo(Math.PI);
  });

  it("las estrellas son deterministas y se repiten en vertical", () => {
    expect(generarEstrellas(10, 5)).toEqual(generarEstrellas(10, 5));
    expect(sombrasDeCapa(generarEstrellas(3, 1), "red").split(",")).toHaveLength(6);
    expect(desplazamientoDeCapa(0, 0.1, 800)).toBeCloseTo(0);
    expect(desplazamientoDeCapa(10000, 0.1, 800)).toBeLessThanOrEqual(0);
    expect(desplazamientoDeCapa(10000, 0.1, 800)).toBeGreaterThan(-800);
  });
});
