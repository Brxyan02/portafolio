import { describe, expect, it } from "vitest";
import { experiencias } from "../../src/datos/contenido.ts";
import { resumenExperiencia } from "../../src/datos/resumenExperiencia.ts";

describe("resumen de experiencia", () => {
  it("cubre todas las experiencias principales y solo esas", () => {
    expect(new Set(resumenExperiencia.keys())).toEqual(new Set(experiencias.map(({ lugar }) => lugar)));
  });

  for (const experiencia of experiencias) {
    it(`ofrece tres logros breves y fieles para ${experiencia.lugar}`, () => {
      const logros = resumenExperiencia.get(experiencia.lugar)?.logros ?? [];
      expect(logros).toHaveLength(3);
      expect(new Set(logros.map(({ texto }) => texto)).size).toBe(3);

      for (const { texto } of logros) {
        expect(texto.trim().split(/\s+/u).length).toBeLessThanOrEqual(12);
        expect(experiencia.logros.some((logro) => logro.toLowerCase().includes(texto.toLowerCase()))).toBe(true);
      }
    });
  }
});
