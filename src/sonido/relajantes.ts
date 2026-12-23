import { tempoEnPasoBloques } from "./bloques.ts";
import { crearGenerador, crearSelectorDeSecciones } from "./lofi.ts";
import type { Generador } from "./lofi.ts";

export type PistaRelajante = "noche" | "bosque" | "oceano";

export interface AcordeRelajante {
  nombre: string;
  notas: readonly number[];
}

export interface SeccionRelajante {
  id: string;
  tonalidad: string;
  pulsosPorMinuto: number;
  escala: readonly number[];
  armonia: readonly number[];
  progresion: readonly [AcordeRelajante, AcordeRelajante, AcordeRelajante, AcordeRelajante];
}

export interface NotaRelajante {
  paso: number;
  nota: number;
  pasos: number;
}

export interface FraseRelajante {
  notas: readonly NotaRelajante[];
  campanillas: readonly { paso: number; nota: number }[];
  arpegio: readonly { paso: number; nota: number }[];
}

export interface PasoRelajante {
  acorde: { notas: readonly number[]; pasos: number } | null;
  melodia: { nota: number; pasos: number } | null;
  campanillas: readonly number[];
  arpegio: number | null;
}

export interface RelajanteReproducido {
  paso: PasoRelajante;
  duracion: number;
  seccion: SeccionRelajante;
  numeroSeccion: number;
  inicioDeSeccion: boolean;
}

type Lista = readonly [number, ...number[]];

export interface PerfilRelajante {
  nombre: PistaRelajante;
  secciones: readonly [SeccionRelajante, ...SeccionRelajante[]];
  notaBaja: number;
  notaAlta: number;
  campanillaBaja: number;
  campanillaAlta: number;
  pasosPorAcorde: number;
  probabilidadSilencio: number;
  cantidades: Lista;
  duraciones: Lista;
  separaciones: Lista;
  inicios: Lista;
  cantidadesCampanilla: Lista;
  iniciosCampanilla: Lista;
  arpegioCada: number;
  probabilidadOmitirArpegio: number;
  tempoMinimo: number;
  tempoMaximo: number;
}

export const NOTA_MINIMA_RELAJANTE = 36;
export const NOTA_MAXIMA_RELAJANTE = 96;

const dos = (nombre: string, notas: readonly number[]): AcordeRelajante => ({ nombre, notas });

const cmaj7 = dos("Cmaj7", [36, 43, 52, 59]);
const am7 = dos("Am7", [45, 52, 55, 60]);
const fmaj7 = dos("Fmaj7", [41, 48, 52, 57]);
const g6 = dos("G6", [43, 50, 55, 59]);
const gmaj7Noche = dos("Gmaj7", [43, 50, 54, 59]);
const em7Noche = dos("Em7", [40, 47, 55, 62]);
const dadd9Noche = dos("Dadd9", [38, 45, 52, 54]);

const gmaj7 = dos("Gmaj7", [43, 55, 59, 62, 66]);
const em7 = dos("Em7", [40, 52, 55, 59, 62]);
const cmaj7Bosque = dos("Cmaj7", [36, 55, 59, 64]);
const dadd9 = dos("Dadd9", [38, 57, 64, 66]);
const am7Bosque = dos("Am7", [45, 55, 60, 64]);

const dmaj9 = dos("Dmaj9", [38, 50, 57, 61, 64]);
const bm9 = dos("Bm9", [47, 54, 57, 61, 62]);
const gmaj7s11 = dos("Gmaj7#11", [43, 54, 59, 62, 61]);
const asus = dos("Asus", [45, 52, 57, 62]);
const fsm7 = dos("F#m7", [42, 52, 57, 61]);

const doMayor: readonly number[] = [0, 2, 4, 5, 7, 9, 11];
const solMayor: readonly number[] = [7, 9, 11, 0, 2, 4, 6];
const reMayor: readonly number[] = [2, 4, 6, 7, 9, 11, 1];
const pentatonicaDo: readonly number[] = [0, 2, 4, 7, 9];
const pentatonicaSol: readonly number[] = [7, 9, 11, 2, 4];

export const perfilNoche: PerfilRelajante = {
  nombre: "noche",
  secciones: [
    { id: "estrellas-do", tonalidad: "Do mayor", pulsosPorMinuto: 54, escala: pentatonicaDo, armonia: doMayor, progresion: [cmaj7, am7, fmaj7, g6] },
    { id: "luna-sol", tonalidad: "Sol mayor", pulsosPorMinuto: 50, escala: pentatonicaSol, armonia: solMayor, progresion: [gmaj7Noche, em7Noche, cmaj7, dadd9Noche] },
    { id: "cuna-do", tonalidad: "Do mayor", pulsosPorMinuto: 58, escala: pentatonicaDo, armonia: doMayor, progresion: [fmaj7, cmaj7, g6, am7] },
    { id: "cielo-sol", tonalidad: "Sol mayor", pulsosPorMinuto: 52, escala: pentatonicaSol, armonia: solMayor, progresion: [em7Noche, cmaj7, gmaj7Noche, dadd9Noche] },
  ],
  notaBaja: 76,
  notaAlta: 88,
  campanillaBaja: 88,
  campanillaAlta: 96,
  pasosPorAcorde: 16,
  probabilidadSilencio: 0.3,
  cantidades: [1, 1, 2],
  duraciones: [6, 8],
  separaciones: [5, 6, 7],
  inicios: [0, 2, 4, 6],
  cantidadesCampanilla: [0, 1, 1, 2, 3],
  iniciosCampanilla: [2, 5, 8, 11, 13],
  arpegioCada: 0,
  probabilidadOmitirArpegio: 0,
  tempoMinimo: 50,
  tempoMaximo: 58,
};

export const perfilBosque: PerfilRelajante = {
  nombre: "bosque",
  secciones: [
    { id: "claro-sol", tonalidad: "Sol mayor", pulsosPorMinuto: 60, escala: solMayor, armonia: solMayor, progresion: [gmaj7, em7, cmaj7Bosque, dadd9] },
    { id: "sendero-mi-menor", tonalidad: "Mi menor", pulsosPorMinuto: 56, escala: solMayor, armonia: solMayor, progresion: [em7, cmaj7Bosque, gmaj7, dadd9] },
    { id: "arroyo-sol", tonalidad: "Sol mayor", pulsosPorMinuto: 64, escala: solMayor, armonia: solMayor, progresion: [cmaj7Bosque, gmaj7, am7Bosque, dadd9] },
    { id: "musgo-mi-menor", tonalidad: "Mi menor", pulsosPorMinuto: 58, escala: solMayor, armonia: solMayor, progresion: [em7, am7Bosque, cmaj7Bosque, dadd9] },
  ],
  notaBaja: 67,
  notaAlta: 84,
  campanillaBaja: 84,
  campanillaAlta: 84,
  pasosPorAcorde: 16,
  probabilidadSilencio: 0.25,
  cantidades: [1, 2, 2, 3],
  duraciones: [4, 6, 8],
  separaciones: [4, 5, 6],
  inicios: [0, 2, 4],
  cantidadesCampanilla: [0],
  iniciosCampanilla: [0],
  arpegioCada: 4,
  probabilidadOmitirArpegio: 0.3,
  tempoMinimo: 56,
  tempoMaximo: 64,
};

export const perfilOceano: PerfilRelajante = {
  nombre: "oceano",
  secciones: [
    { id: "marea-re-mayor", tonalidad: "Re mayor", pulsosPorMinuto: 56, escala: reMayor, armonia: reMayor, progresion: [dmaj9, gmaj7s11, bm9, asus] },
    { id: "profundo-si-menor", tonalidad: "Si menor", pulsosPorMinuto: 52, escala: reMayor, armonia: reMayor, progresion: [bm9, fsm7, gmaj7s11, asus] },
    { id: "calma-re-mayor", tonalidad: "Re mayor", pulsosPorMinuto: 60, escala: reMayor, armonia: reMayor, progresion: [dmaj9, bm9, gmaj7s11, asus] },
    { id: "oleaje-si-menor", tonalidad: "Si menor", pulsosPorMinuto: 54, escala: reMayor, armonia: reMayor, progresion: [bm9, gmaj7s11, dmaj9, fsm7] },
  ],
  notaBaja: 69,
  notaAlta: 86,
  campanillaBaja: 86,
  campanillaAlta: 86,
  pasosPorAcorde: 32,
  probabilidadSilencio: 0.4,
  cantidades: [1, 1, 2],
  duraciones: [8, 12],
  separaciones: [8, 10],
  inicios: [0, 4, 8, 12],
  cantidadesCampanilla: [0],
  iniciosCampanilla: [0],
  arpegioCada: 0,
  probabilidadOmitirArpegio: 0,
  tempoMinimo: 52,
  tempoMaximo: 60,
};

export const perfilesRelajantes: Readonly<Record<PistaRelajante, PerfilRelajante>> = {
  noche: perfilNoche,
  bosque: perfilBosque,
  oceano: perfilOceano,
};

function entero(generador: Generador, limite: number): number {
  return Math.floor(generador() * limite);
}

function elegir(generador: Generador, lista: Lista): number {
  return lista.at(entero(generador, lista.length)) ?? lista[0];
}

function notasEnRango(escala: readonly number[], baja: number, alta: number): readonly number[] {
  return Array.from({ length: Math.max(0, alta - baja + 1) }, (_, indice) => baja + indice).filter((nota) => escala.includes(nota % 12));
}

export function notasDeMelodiaRelajante(perfil: PerfilRelajante, seccion: SeccionRelajante): readonly number[] {
  return notasEnRango(seccion.escala, perfil.notaBaja, perfil.notaAlta);
}

export function notasDeCampanillaRelajante(perfil: PerfilRelajante, seccion: SeccionRelajante): readonly number[] {
  return notasEnRango(seccion.escala, perfil.campanillaBaja, perfil.campanillaAlta);
}

function generarFrase(perfil: PerfilRelajante, seccion: SeccionRelajante, generador: Generador, acorde: AcordeRelajante, evitarSilencio: boolean): FraseRelajante {
  const arpegio: { paso: number; nota: number }[] = [];
  if (perfil.arpegioCada > 0) {
    const cuerdas = acorde.notas.slice(1);
    const patron = [0, 1, 2, 3, 2, 1];
    for (let paso = 0, k = 0; paso < perfil.pasosPorAcorde; paso += perfil.arpegioCada, k += 1) {
      const nota = cuerdas.at((patron.at(k % patron.length) ?? 0) % cuerdas.length);
      if (nota !== undefined && generador() >= perfil.probabilidadOmitirArpegio) arpegio.push({ paso, nota });
    }
  }
  const disponibles = notasDeMelodiaRelajante(perfil, seccion);
  const silencio = !evitarSilencio && generador() < perfil.probabilidadSilencio;
  const notas: NotaRelajante[] = [];
  if (!silencio) {
    const tonos = disponibles.filter((nota) => acorde.notas.some((base) => base % 12 === nota % 12));
    const fuente = tonos.length > 0 ? tonos : disponibles;
    const inicial = fuente.at(entero(generador, fuente.length)) ?? perfil.notaBaja;
    let indice = Math.max(0, disponibles.indexOf(inicial));
    let paso = elegir(generador, perfil.inicios);
    const cantidad = elegir(generador, perfil.cantidades);
    for (let i = 0; i < cantidad && paso < perfil.pasosPorAcorde - 2; i += 1) {
      const nota = disponibles.at(indice);
      if (nota !== undefined) notas.push({ paso, nota, pasos: elegir(generador, perfil.duraciones) });
      paso += elegir(generador, perfil.separaciones);
      indice = Math.min(disponibles.length - 1, Math.max(0, indice + elegir(generador, [-2, -1, 1, 2])));
    }
  }
  const altas = notasDeCampanillaRelajante(perfil, seccion);
  const cantidadCampanillas = altas.length > 0 ? elegir(generador, perfil.cantidadesCampanilla) : 0;
  const campanillas: { paso: number; nota: number }[] = [];
  for (let i = 0; i < cantidadCampanillas; i += 1) {
    const nota = altas.at(entero(generador, altas.length));
    const paso = elegir(generador, perfil.iniciosCampanilla);
    if (nota !== undefined && !campanillas.some((existente) => existente.paso === paso)) campanillas.push({ paso, nota });
  }
  return { notas, campanillas, arpegio };
}

export function crearFraseRelajante(perfil: PerfilRelajante, seccion: SeccionRelajante, generador: Generador, acorde: AcordeRelajante, anterior: FraseRelajante | null): FraseRelajante {
  const claveAnterior = anterior === null ? null : JSON.stringify(anterior);
  const evitarSilencio = anterior?.notas.length === 0;
  for (let intento = 0; intento < 12; intento += 1) {
    const frase = generarFrase(perfil, seccion, generador, acorde, evitarSilencio);
    if (JSON.stringify(frase) !== claveAnterior) return frase;
  }
  const respaldo = generarFrase(perfil, seccion, generador, acorde, true);
  const primera = respaldo.notas.at(0);
  if (primera === undefined || JSON.stringify(respaldo) !== claveAnterior) return respaldo;
  const alterna = notasDeMelodiaRelajante(perfil, seccion).find((nota) => nota !== primera.nota) ?? primera.nota;
  return { ...respaldo, notas: [{ ...primera, nota: alterna }, ...respaldo.notas.slice(1)] };
}

export interface SeccionGeneradaRelajante {
  pasos: readonly PasoRelajante[];
  frases: readonly FraseRelajante[];
}

export function crearSeccionRelajante(perfil: PerfilRelajante, seccion: SeccionRelajante, generador: Generador, anterior: FraseRelajante | null): SeccionGeneradaRelajante {
  const frases: FraseRelajante[] = [];
  const pasos: PasoRelajante[] = [];
  let previa = anterior;
  for (const acorde of seccion.progresion) {
    const frase = crearFraseRelajante(perfil, seccion, generador, acorde, previa);
    frases.push(frase);
    previa = frase;
    for (let indice = 0; indice < perfil.pasosPorAcorde; indice += 1) {
      const nota = frase.notas.find((candidata) => candidata.paso === indice);
      pasos.push({
        acorde: indice === 0 ? { notas: acorde.notas, pasos: perfil.pasosPorAcorde } : null,
        melodia: nota === undefined ? null : { nota: nota.nota, pasos: nota.pasos },
        campanillas: frase.campanillas.filter((campanilla) => campanilla.paso === indice).map((campanilla) => campanilla.nota),
        arpegio: frase.arpegio.find((cuerda) => cuerda.paso === indice)?.nota ?? null,
      });
    }
  }
  return { pasos, frases };
}

export function pasosPorSeccionRelajante(perfil: PerfilRelajante): number {
  return perfil.pasosPorAcorde * 4;
}

export interface ReproductorRelajante {
  siguiente: () => RelajanteReproducido;
}

export function crearReproductorRelajante(perfil: PerfilRelajante, semilla: number): ReproductorRelajante {
  const generador = crearGenerador(semilla);
  const siguienteSeccion = crearSelectorDeSecciones(generador, perfil.secciones.length);
  const total = pasosPorSeccionRelajante(perfil);
  let actual: SeccionRelajante = perfil.secciones[0];
  let anterior: SeccionRelajante | null = null;
  let pasos: readonly PasoRelajante[] = [];
  let ultimaFrase: FraseRelajante | null = null;
  let indice = total;
  let numero = -1;
  return {
    siguiente: () => {
      if (indice >= total) {
        anterior = numero < 0 ? null : actual;
        actual = perfil.secciones.at(siguienteSeccion()) ?? actual;
        const generada = crearSeccionRelajante(perfil, actual, generador, ultimaFrase);
        pasos = generada.pasos;
        ultimaFrase = generada.frases.at(-1) ?? ultimaFrase;
        indice = 0;
        numero += 1;
      }
      const paso = pasos.at(indice) ?? { acorde: null, melodia: null, campanillas: [], arpegio: null };
      const tempo = tempoEnPasoBloques(anterior?.pulsosPorMinuto ?? null, actual.pulsosPorMinuto, indice);
      const resultado: RelajanteReproducido = { paso, duracion: 60 / tempo / 2, seccion: actual, numeroSeccion: numero, inicioDeSeccion: indice === 0 };
      indice += 1;
      return resultado;
    },
  };
}
