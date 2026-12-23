import { describe, expect, it } from "vitest";
import { MAXIMO_ANIMADAS, admiteEfecto, contrasteEntre, hayCupo, pausaEntreRafagas, retrasoDe } from "../../src/utilidades/rafagasIntermitentes.ts";

describe("ráfaga de error", () => {
  it("espera entre 4 y 7 segundos", () => {
    expect(pausaEntreRafagas(0)).toBe(4000);
    expect(pausaEntreRafagas(1)).toBe(7000);
    expect(pausaEntreRafagas(0.5)).toBe(5500);
    expect(pausaEntreRafagas(9)).toBe(7000);
  });

  it("solo aplica ráfaga a palabras cortas", () => {
    expect(admiteEfecto("agentes de IA")).toBe(true);
    expect(admiteEfecto("pruebo antes de producción en cada salida")).toBe(false);
  });

  it("limita a 12 las palabras animadas a la vez", () => {
    expect(hayCupo(MAXIMO_ANIMADAS - 1)).toBe(true);
    expect(hayCupo(MAXIMO_ANIMADAS)).toBe(false);
  });

  it("da un retraso determinista por palabra", () => {
    expect(retrasoDe("pago mixto")).toBe(retrasoDe("pago mixto"));
    expect(retrasoDe("pago mixto")).not.toBe(retrasoDe("IA agéntica"));
    expect(retrasoDe("pago mixto")).toBeLessThan(4);
  });
});

describe("contraste", () => {
  it("el verde brillante sobre el fondo oscuro supera 7:1", () => {
    expect(contrasteEntre([74, 222, 128], [7, 19, 13])).toBeGreaterThanOrEqual(7);
    expect(contrasteEntre([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
  });
});
