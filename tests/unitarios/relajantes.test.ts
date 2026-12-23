import { describe, expect, it } from "vitest";
import { crearGenerador } from "../../src/sonido/lofi.ts";
import {
  NOTA_MAXIMA_RELAJANTE,
  NOTA_MINIMA_RELAJANTE,
  crearFraseRelajante,
  crearReproductorRelajante,
  crearSeccionRelajante,
  notasDeCampanillaRelajante,
  notasDeMelodiaRelajante,
  pasosPorSeccionRelajante,
  perfilesRelajantes,
} from "../../src/sonido/relajantes.ts";
import type { FraseRelajante, PistaRelajante } from "../../src/sonido/relajantes.ts";

const nombres: readonly PistaRelajante[] = ["noche", "bosque", "oceano"];

describe.each(nombres)("pista %s", (nombre) => {
  const perfil = perfilesRelajantes[nombre];

  it("usa tempos lentos entre 50 y 70 bpm y tiene varias secciones", () => {
    expect(perfil.secciones.length).toBeGreaterThanOrEqual(3);
    for (const seccion of perfil.secciones) {
      expect(seccion.pulsosPorMinuto).toBeGreaterThanOrEqual(perfil.tempoMinimo);
      expect(seccion.pulsosPorMinuto).toBeLessThanOrEqual(perfil.tempoMaximo);
      expect(seccion.pulsosPorMinuto).toBeGreaterThanOrEqual(50);
      expect(seccion.pulsosPorMinuto).toBeLessThanOrEqual(70);
    }
  });

  it("los acordes pertenecen a la tonalidad y al registro", () => {
    for (const seccion of perfil.secciones) {
      for (const acorde of seccion.progresion) {
        for (const nota of acorde.notas) {
          expect(seccion.armonia).toContain(nota % 12);
          expect(nota).toBeGreaterThanOrEqual(NOTA_MINIMA_RELAJANTE);
          expect(nota).toBeLessThanOrEqual(NOTA_MAXIMA_RELAJANTE);
        }
      }
    }
  });

  it("la melodía, las campanillas y el arpegio caen dentro de la escala", () => {
    for (const seccion of perfil.secciones) {
      const melodia = notasDeMelodiaRelajante(perfil, seccion);
      const altas = notasDeCampanillaRelajante(perfil, seccion);
      for (let semilla = 1; semilla <= 6; semilla += 1) {
        const generada = crearSeccionRelajante(perfil, seccion, crearGenerador(semilla), null);
        expect(generada.pasos).toHaveLength(pasosPorSeccionRelajante(perfil));
        for (const frase of generada.frases) {
          for (const nota of frase.notas) {
            expect(melodia).toContain(nota.nota);
            expect(seccion.escala).toContain(nota.nota % 12);
            expect(nota.paso).toBeLessThan(perfil.pasosPorAcorde);
          }
          for (const campanilla of frase.campanillas) expect(altas).toContain(campanilla.nota);
          for (const cuerda of frase.arpegio) expect(seccion.armonia).toContain(cuerda.nota % 12);
        }
      }
    }
  });

  it("es determinista con la misma semilla", () => {
    const [seccion] = perfil.secciones;
    expect(crearSeccionRelajante(perfil, seccion, crearGenerador(4), null)).toEqual(crearSeccionRelajante(perfil, seccion, crearGenerador(4), null));
    expect(crearSeccionRelajante(perfil, seccion, crearGenerador(4), null)).not.toEqual(crearSeccionRelajante(perfil, seccion, crearGenerador(5), null));
  });

  it("nunca repite la frase anterior", () => {
    for (const semilla of [1, 2, 3, 40]) {
      const generador = crearGenerador(semilla);
      let previa: FraseRelajante | null = null;
      for (let i = 0; i < 300; i += 1) {
        const seccion = perfil.secciones.at(i % perfil.secciones.length) ?? perfil.secciones[0];
        const frase = crearFraseRelajante(perfil, seccion, generador, seccion.progresion[i % 4] ?? seccion.progresion[0], previa);
        if (previa !== null) expect(JSON.stringify(frase)).not.toBe(JSON.stringify(previa));
        previa = frase;
      }
    }
  });

  it("recorre todas las secciones sin repetir la anterior y deja mucho silencio", () => {
    const reproductor = crearReproductorRelajante(perfil, 17);
    const otro = crearReproductorRelajante(perfil, 17);
    const vistas: string[] = [];
    let ultima = "";
    let sonando = 0;
    const total = pasosPorSeccionRelajante(perfil) * 25;
    for (let i = 0; i < total; i += 1) {
      const paso = reproductor.siguiente();
      expect(paso).toEqual(otro.siguiente());
      expect(Number.isFinite(paso.duracion)).toBe(true);
      if (paso.inicioDeSeccion) {
        expect(paso.seccion.id).not.toBe(ultima);
        ultima = paso.seccion.id;
        vistas.push(paso.seccion.id);
      }
      if (paso.paso.melodia !== null) sonando += 1;
    }
    expect(new Set(vistas).size).toBe(perfil.secciones.length);
    expect(sonando / total).toBeLessThan(0.3);
  });
});

describe("carácter de cada pista", () => {
  it("Noche usa pentatónica mayor de cinco notas", () => {
    for (const seccion of perfilesRelajantes.noche.secciones) expect(seccion.escala).toHaveLength(5);
  });

  it("Bosque tiene arpegios lentos y tonalidades Sol mayor y Mi menor", () => {
    expect(perfilesRelajantes.bosque.arpegioCada).toBeGreaterThanOrEqual(4);
    expect(new Set(perfilesRelajantes.bosque.secciones.map((seccion) => seccion.tonalidad))).toEqual(new Set(["Sol mayor", "Mi menor"]));
  });

  it("Océano sostiene cada acorde 16 segundos o más y usa Re mayor y Si menor", () => {
    const perfil = perfilesRelajantes.oceano;
    for (const seccion of perfil.secciones) expect((perfil.pasosPorAcorde / 2) * (60 / seccion.pulsosPorMinuto)).toBeGreaterThanOrEqual(16);
    expect(new Set(perfil.secciones.map((seccion) => seccion.tonalidad))).toEqual(new Set(["Re mayor", "Si menor"]));
  });
});
