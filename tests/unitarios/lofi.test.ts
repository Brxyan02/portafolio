import { describe, expect, it } from "vitest";
import {
  COMPASES_POR_SECCION,
  PASOS_POR_COMPAS,
  PASOS_POR_SECCION,
  TEMPO_MAXIMO,
  TEMPO_MINIMO,
  bajoDelAcorde,
  crearGenerador,
  crearReproductorLofi,
  crearSeccion,
  crearSelectorDeSecciones,
  duracionDelPasoLofi,
  notasDelAcorde,
  notasDeLaEscala,
  seccionesLofi,
  tempoEnPaso,
} from "../../src/sonido/lofi.ts";

describe("generador con semilla", () => {
  it("repite la misma secuencia con la misma semilla y cambia con otra", () => {
    const a = crearGenerador(7);
    const b = crearGenerador(7);
    const c = crearGenerador(8);
    const primeros = Array.from({ length: 20 }, () => a());
    expect(Array.from({ length: 20 }, () => b())).toEqual(primeros);
    expect(Array.from({ length: 20 }, () => c())).not.toEqual(primeros);
    expect(primeros.every((valor) => valor >= 0 && valor < 1)).toBe(true);
  });
});

describe("secciones lo-fi", () => {
  it("hay al menos cinco, con progresiones distintas y tempos suaves", () => {
    expect(seccionesLofi.length).toBeGreaterThanOrEqual(5);
    const progresiones = new Set(seccionesLofi.map((seccion) => JSON.stringify(seccion.progresion)));
    expect(progresiones.size).toBe(seccionesLofi.length);
    for (const seccion of seccionesLofi) {
      expect(seccion.pulsosPorMinuto).toBeGreaterThanOrEqual(TEMPO_MINIMO);
      expect(seccion.pulsosPorMinuto).toBeLessThanOrEqual(TEMPO_MAXIMO);
    }
  });

  it("usa tonalidades cercanas e instrumentos variados", () => {
    expect(new Set(seccionesLofi.map((seccion) => seccion.tonalidad))).toEqual(new Set(["La menor", "Do mayor", "Re menor"]));
    expect(new Set(seccionesLofi.map((seccion) => seccion.instrumento))).toEqual(new Set(["rhodes", "piano", "guitarra", "pad"]));
  });

  it("los acordes son de séptima en un registro suave", () => {
    for (const seccion of seccionesLofi) {
      for (const acorde of seccion.progresion) {
        expect(notasDelAcorde(acorde)).toHaveLength(4);
        for (const nota of notasDelAcorde(acorde)) {
          expect(nota).toBeGreaterThanOrEqual(55);
          expect(nota).toBeLessThanOrEqual(78);
        }
        expect(bajoDelAcorde(acorde)).toBeGreaterThanOrEqual(36);
        expect(bajoDelAcorde(acorde)).toBeLessThanOrEqual(47);
      }
    }
  });

  it("la misma semilla produce la misma sección y otra la cambia", () => {
    const [seccion] = seccionesLofi;
    expect(crearSeccion(seccion, crearGenerador(3))).toEqual(crearSeccion(seccion, crearGenerador(3)));
    expect(crearSeccion(seccion, crearGenerador(3))).not.toEqual(crearSeccion(seccion, crearGenerador(4)));
  });

  it("las melodías quedan dentro de la escala y del registro", () => {
    for (const seccion of seccionesLofi) {
      for (const semilla of [1, 2, 3, 4, 5]) {
        const pasos = crearSeccion(seccion, crearGenerador(semilla));
        expect(pasos).toHaveLength(PASOS_POR_SECCION);
        expect(pasos.length).toBe(COMPASES_POR_SECCION * PASOS_POR_COMPAS);
        for (const paso of pasos) {
          if (paso.melodia !== null) {
            expect(seccion.escala).toContain(paso.melodia.nota % 12);
            expect(notasDeLaEscala(seccion.escala)).toContain(paso.melodia.nota);
          }
          const notas = [...(paso.acorde?.notas ?? []), ...(paso.bajo === null ? [] : [paso.bajo]), ...(paso.melodia === null ? [] : [paso.melodia.nota])];
          for (const nota of notas) {
            expect(nota).toBeGreaterThanOrEqual(36);
            expect(nota).toBeLessThanOrEqual(84);
          }
        }
      }
    }
  });

  it("incluye compases de respiro y compases sin batería a lo largo de varias semillas", () => {
    const [seccion] = seccionesLofi;
    let sinMelodia = 0;
    let sinGolpes = 0;
    for (let semilla = 0; semilla < 40; semilla += 1) {
      const pasos = crearSeccion(seccion, crearGenerador(semilla));
      for (let compas = 0; compas < COMPASES_POR_SECCION; compas += 1) {
        const delCompas = pasos.slice(compas * PASOS_POR_COMPAS, (compas + 1) * PASOS_POR_COMPAS);
        if (delCompas.every((paso) => paso.melodia === null)) sinMelodia += 1;
        if (delCompas.every((paso) => paso.golpes.length === 0)) sinGolpes += 1;
      }
    }
    expect(sinMelodia).toBeGreaterThan(0);
    expect(sinGolpes).toBeGreaterThan(0);
  });
});

describe("orden de secciones", () => {
  it("nunca repite la misma sección de forma consecutiva", () => {
    for (const semilla of [1, 2, 3, 99, 2024]) {
      const siguiente = crearSelectorDeSecciones(crearGenerador(semilla), seccionesLofi.length);
      const orden = Array.from({ length: 1000 }, () => siguiente());
      for (let i = 1; i < orden.length; i += 1) expect(orden[i]).not.toBe(orden[i - 1]);
      expect(new Set(orden).size).toBe(seccionesLofi.length);
    }
  });

  it("es reproducible con la misma semilla", () => {
    const a = crearSelectorDeSecciones(crearGenerador(5), 6);
    const b = crearSelectorDeSecciones(crearGenerador(5), 6);
    expect(Array.from({ length: 30 }, () => a())).toEqual(Array.from({ length: 30 }, () => b()));
  });
});

describe("tempo", () => {
  it("cambia solo al inicio de una sección y de forma gradual", () => {
    expect(tempoEnPaso(72, 78, 0)).toBe(72);
    expect(tempoEnPaso(72, 78, 8)).toBeCloseTo(75, 10);
    expect(tempoEnPaso(72, 78, PASOS_POR_COMPAS)).toBe(78);
    expect(tempoEnPaso(null, 78, 0)).toBe(78);
  });

  it("el swing conserva la duración de cada par de pasos", () => {
    expect(duracionDelPasoLofi(75, 0) + duracionDelPasoLofi(75, 1)).toBeCloseTo(2 * (60 / 75 / 4), 10);
  });
});

describe("reproductor", () => {
  it("recorre secciones completas sin repetir la anterior y con tempo dentro del rango", () => {
    const reproductor = crearReproductorLofi(11);
    const vistas: string[] = [];
    let ultimaId = "";
    for (let i = 0; i < PASOS_POR_SECCION * 30; i += 1) {
      const paso = reproductor.siguiente();
      if (paso.inicioDeSeccion) {
        expect(paso.seccion.id).not.toBe(ultimaId);
        ultimaId = paso.seccion.id;
        vistas.push(paso.seccion.id);
      }
      const bpm = 60 / paso.duracion / 4;
      expect(Number.isFinite(paso.duracion)).toBe(true);
      expect(bpm).toBeGreaterThan(TEMPO_MINIMO * 0.8);
      expect(bpm).toBeLessThan(TEMPO_MAXIMO * 1.25);
    }
    expect(vistas).toHaveLength(30);
    expect(new Set(vistas).size).toBe(seccionesLofi.length);
  });

  it("es determinista con la misma semilla", () => {
    const a = crearReproductorLofi(21);
    const b = crearReproductorLofi(21);
    for (let i = 0; i < 300; i += 1) expect(a.siguiente()).toEqual(b.siguiente());
  });
});
