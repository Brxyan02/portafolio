import { describe, expect, it } from "vitest";
import { MAXIMO_ANIMADAS, admiteEfecto, hayCupo, mezclarTexto, pausaEntreRafagas } from "../../src/utilidades/rafagasIntermitentes.ts";

describe("decodificado ocasional", () => {
  it("espera entre 5 y 8 segundos", () => {
    expect(pausaEntreRafagas(0)).toBe(5000);
    expect(pausaEntreRafagas(1)).toBe(8000);
    expect(pausaEntreRafagas(0.5)).toBe(6500);
    expect(pausaEntreRafagas(9)).toBe(8000);
  });

  it("solo decodifica palabras cortas", () => {
    expect(admiteEfecto("agentes de IA")).toBe(true);
    expect(admiteEfecto("pruebo antes de producción en cada salida")).toBe(false);
  });

  it("limita a 12 las palabras animadas a la vez", () => {
    expect(hayCupo(MAXIMO_ANIMADAS - 1)).toBe(true);
    expect(hayCupo(MAXIMO_ANIMADAS)).toBe(false);
  });
});

describe("mezclarTexto", () => {
  it("mantiene el largo y los espacios", () => {
    const mezclado = mezclarTexto("pago mixto", 0, () => 0.5);
    expect(mezclado).toHaveLength("pago mixto".length);
    expect(mezclado[4]).toBe(" ");
    expect(mezclado).not.toBe("pago mixto");
  });

  it("deja resueltas las primeras letras", () => {
    expect(mezclarTexto("pago mixto", 4, () => 0.5).startsWith("pago")).toBe(true);
    expect(mezclarTexto("pago mixto", 10, () => 0.5)).toBe("pago mixto");
  });
});
