import { describe, expect, it } from "vitest";
import { PASOS_POR_COMPAS, clasesDeNotaPentatonica, crearPartitura, duracionDePaso, frecuenciaDeNota } from "../../src/sonido/secuenciador.ts";

describe("secuenciador", () => {
  it("convierte notas MIDI a frecuencias", () => {
    expect(frecuenciaDeNota(69)).toBeCloseTo(440, 5);
    expect(frecuenciaDeNota(81)).toBeCloseTo(880, 5);
    expect(frecuenciaDeNota(57)).toBeCloseTo(220, 5);
  });

  it("calcula la duración de un paso a 108 pulsos por minuto", () => {
    expect(duracionDePaso()).toBeCloseTo(60 / 108 / 4, 8);
    expect(duracionDePaso(120)).toBeCloseTo(0.125, 8);
  });

  it("genera cuatro compases de dieciséis pasos", () => {
    expect(crearPartitura()).toHaveLength(4 * PASOS_POR_COMPAS);
  });

  it("mantiene la melodía en la escala menor pentatónica de La", () => {
    const melodia = crearPartitura().flatMap((paso) => (paso.melodia === null ? [] : [paso.melodia]));
    expect(melodia.length).toBeGreaterThan(8);
    for (const nota of melodia) expect(clasesDeNotaPentatonica).toContain(nota % 12);
  });

  it("pone el bajo en cada pulso de cada compás", () => {
    const partitura = crearPartitura();
    for (let compas = 0; compas < 4; compas += 1) {
      for (const pulso of [0, 4, 8, 12]) expect(partitura[compas * PASOS_POR_COMPAS + pulso]?.bajo).not.toBeNull();
    }
    expect(partitura[0]?.bajo).toBe(45);
  });

  it("toca el arpegio solo en corcheas y con notas del acorde", () => {
    const partitura = crearPartitura();
    expect(partitura[1]?.arpegio).toBeNull();
    expect(partitura[0]?.arpegio).toBe(57);
    expect(partitura[2]?.arpegio).toBe(60);
  });
});
