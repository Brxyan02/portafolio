import { describe, expect, it } from "vitest";
import {
  PASOS_POR_ACORDE,
  PASOS_POR_SECCION_BLOQUES,
  TEMPO_MAXIMO_BLOQUES,
  TEMPO_MINIMO_BLOQUES,
  crearFrase,
  crearReproductorBloques,
  crearSeccionBloques,
  duracionDelPasoBloques,
  escalaBloques,
  notasDeMelodia,
  seccionesBloques,
  tempoEnPasoBloques,
} from "../../src/sonido/bloques.ts";
import type { Frase } from "../../src/sonido/bloques.ts";
import { crearGenerador } from "../../src/sonido/lofi.ts";

describe("secciones de Bloques", () => {
  it("usan tempos muy lentos y tonalidades luminosas", () => {
    expect(seccionesBloques.length).toBeGreaterThanOrEqual(4);
    for (const seccion of seccionesBloques) {
      expect(seccion.pulsosPorMinuto).toBeGreaterThanOrEqual(TEMPO_MINIMO_BLOQUES);
      expect(seccion.pulsosPorMinuto).toBeLessThanOrEqual(TEMPO_MAXIMO_BLOQUES);
    }
    expect(new Set(seccionesBloques.map((seccion) => seccion.tonalidad))).toEqual(new Set(["Do mayor", "Fa lidio"]));
  });

  it("todos los acordes caen dentro de la escala y del registro", () => {
    const nombres = new Set<string>();
    for (const seccion of seccionesBloques) {
      for (const acorde of seccion.progresion) {
        nombres.add(acorde.nombre);
        for (const nota of acorde.notas) {
          expect(escalaBloques).toContain(nota % 12);
          expect(nota).toBeGreaterThanOrEqual(36);
          expect(nota).toBeLessThanOrEqual(84);
        }
      }
    }
    expect(nombres).toEqual(new Set(["Cmaj9", "Fmaj7#11", "Am9", "Gsus"]));
  });
});

describe("frases con semilla", () => {
  it("son deterministas con la misma semilla", () => {
    const [seccion] = seccionesBloques;
    expect(crearSeccionBloques(seccion, crearGenerador(9), null)).toEqual(crearSeccionBloques(seccion, crearGenerador(9), null));
    expect(crearSeccionBloques(seccion, crearGenerador(9), null)).not.toEqual(crearSeccionBloques(seccion, crearGenerador(10), null));
  });

  it("las notas de melodía y campanilla están en la escala y en el registro", () => {
    const permitidas = notasDeMelodia();
    for (const seccion of seccionesBloques) {
      for (let semilla = 1; semilla <= 8; semilla += 1) {
        const generada = crearSeccionBloques(seccion, crearGenerador(semilla), null);
        expect(generada.pasos).toHaveLength(PASOS_POR_SECCION_BLOQUES);
        for (const frase of generada.frases) {
          for (const nota of frase.notas) {
            expect(permitidas).toContain(nota.nota);
            expect(escalaBloques).toContain(nota.nota % 12);
            expect(nota.paso).toBeLessThan(PASOS_POR_ACORDE);
          }
          if (frase.campanilla !== null) expect(escalaBloques).toContain(frase.campanilla.nota % 12);
        }
      }
    }
  });

  it("nunca repite la frase anterior, ni dentro ni entre secciones", () => {
    for (const semilla of [1, 2, 3, 77]) {
      const generador = crearGenerador(semilla);
      let previa: Frase | null = null;
      for (let i = 0; i < 400; i += 1) {
        const seccion = seccionesBloques.at(i % seccionesBloques.length) ?? seccionesBloques[0];
        const frase = crearFrase(generador, seccion.progresion[i % 4] ?? seccion.progresion[0], previa);
        if (previa !== null) expect(JSON.stringify(frase)).not.toBe(JSON.stringify(previa));
        previa = frase;
      }
    }
  });

  it("deja mucho silencio: pocas notas por frase y algunas frases vacías", () => {
    const generador = crearGenerador(5);
    const [seccion] = seccionesBloques;
    let previa: Frase | null = null;
    let vacias = 0;
    for (let i = 0; i < 200; i += 1) {
      const frase = crearFrase(generador, seccion.progresion[0], previa);
      expect(frase.notas.length).toBeLessThanOrEqual(3);
      if (frase.notas.length === 0) vacias += 1;
      previa = frase;
    }
    expect(vacias).toBeGreaterThan(0);
  });
});

describe("tempo y reproductor", () => {
  it("el tempo cambia gradualmente solo al inicio de la sección", () => {
    expect(tempoEnPasoBloques(60, 56, 0)).toBe(60);
    expect(tempoEnPasoBloques(60, 56, 4)).toBeCloseTo(58, 10);
    expect(tempoEnPasoBloques(60, 56, 8)).toBe(56);
    expect(tempoEnPasoBloques(null, 56, 0)).toBe(56);
    expect(duracionDelPasoBloques(60)).toBe(0.5);
  });

  it("no repite secciones consecutivas, recorre todas y es determinista", () => {
    const reproductor = crearReproductorBloques(31);
    const otro = crearReproductorBloques(31);
    const vistas: string[] = [];
    let ultima = "";
    let sinNada = 0;
    for (let i = 0; i < PASOS_POR_SECCION_BLOQUES * 25; i += 1) {
      const paso = reproductor.siguiente();
      expect(paso).toEqual(otro.siguiente());
      expect(Number.isFinite(paso.duracion)).toBe(true);
      if (paso.inicioDeSeccion) {
        expect(paso.seccion.id).not.toBe(ultima);
        ultima = paso.seccion.id;
        vistas.push(paso.seccion.id);
      }
      if (paso.paso.acorde === null && paso.paso.melodia === null && paso.paso.campanilla === null) sinNada += 1;
    }
    expect(new Set(vistas).size).toBe(seccionesBloques.length);
    expect(sinNada).toBeGreaterThan(PASOS_POR_SECCION_BLOQUES * 25 * 0.5);
  });
});
