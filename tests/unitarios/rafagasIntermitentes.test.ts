import { describe, expect, it } from "vitest";
import {
  MAXIMO_ANIMADAS,
  MAXIMO_LETRAS_QUE_FALLAN,
  admiteEfecto,
  contrasteEntre,
  desfaseDeLetra,
  duracionDeCiclo,
  faseDeCiclo,
  hayCupo,
  letrasQueFallan,
} from "../../src/utilidades/rafagasIntermitentes.ts";

describe("neón averiado", () => {
  it("solo anima palabras cortas", () => {
    expect(admiteEfecto("agentes de IA")).toBe(true);
    expect(admiteEfecto("pruebo antes de producción en cada salida")).toBe(false);
  });

  it("limita a 12 las palabras animadas a la vez", () => {
    expect(hayCupo(MAXIMO_ANIMADAS - 1)).toBe(true);
    expect(hayCupo(MAXIMO_ANIMADAS)).toBe(false);
  });

  it("hace fallar una o dos letras distintas y nunca un espacio", () => {
    for (const palabra of ["cerrar la caja", "pago mixto", "IA agéntica", "x", "CMS propio"]) {
      const fallan = letrasQueFallan(palabra);
      expect(fallan.length).toBeGreaterThanOrEqual(1);
      expect(fallan.length).toBeLessThanOrEqual(MAXIMO_LETRAS_QUE_FALLAN);
      expect(new Set(fallan).size).toBe(fallan.length);
      for (const indice of fallan) expect(Array.from(palabra)[indice]).not.toBe(" ");
    }
    expect(letrasQueFallan("pago mixto")).toEqual(letrasQueFallan("pago mixto"));
  });

  it("reparte los fallos en el ciclo para que no coincidan", () => {
    expect(desfaseDeLetra(0, 2, 10)).toBe(0);
    expect(desfaseDeLetra(1, 2, 10)).toBe(5);
    expect(desfaseDeLetra(0, 1, 10)).toBe(0);
  });

  it("da ciclos de 9 a 12 segundos con fase propia", () => {
    for (const palabra of ["cerrar la caja", "pago mixto", "IA agéntica"]) {
      expect(duracionDeCiclo(palabra)).toBeGreaterThanOrEqual(9);
      expect(duracionDeCiclo(palabra)).toBeLessThan(12);
      expect(faseDeCiclo(palabra)).toBeLessThan(9);
    }
    expect(faseDeCiclo("pago mixto")).not.toBe(faseDeCiclo("IA agéntica"));
  });
});

describe("contraste", () => {
  it("el verde del neón sobre el fondo oscuro supera 7:1", () => {
    expect(contrasteEntre([134, 239, 172], [7, 19, 13])).toBeGreaterThanOrEqual(7);
    expect(contrasteEntre([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
  });
});
