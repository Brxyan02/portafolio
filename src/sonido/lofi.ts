import type { Acorde, Golpe } from "./partituras.ts";

export type Instrumento = "rhodes" | "piano" | "guitarra" | "pad";
export type NivelBateria = "completa" | "suave" | "ninguna";
type CalidadAcorde = "m7" | "maj7" | "7";

export interface DefinicionAcorde {
  raiz: number;
  calidad: CalidadAcorde;
}

export interface SeccionLofi {
  id: string;
  tonalidad: string;
  instrumento: Instrumento;
  pulsosPorMinuto: number;
  escala: readonly number[];
  progresion: readonly [DefinicionAcorde, DefinicionAcorde, DefinicionAcorde, DefinicionAcorde];
  bateria: "completa" | "suave";
}

export interface Melodia {
  nota: number;
  pasos: number;
}

export interface PasoLofi {
  bajo: number | null;
  acorde: Acorde | null;
  melodia: Melodia | null;
  golpes: readonly Golpe[];
}

export interface PasoReproducido {
  paso: PasoLofi;
  duracion: number;
  seccion: SeccionLofi;
  numeroSeccion: number;
  indicePaso: number;
  inicioDeSeccion: boolean;
}

export const PASOS_POR_COMPAS = 16;
export const COMPASES_POR_SECCION = 8;
export const PASOS_POR_SECCION = PASOS_POR_COMPAS * COMPASES_POR_SECCION;
export const SWING = 0.14;
export const TEMPO_MINIMO = 70;
export const TEMPO_MAXIMO = 82;
export const NOTA_MINIMA = 36;
export const NOTA_MAXIMA = 84;

const NOTA_MELODIA_BAJA = 62;
const NOTA_MELODIA_ALTA = 79;
const intervalos: Readonly<Record<CalidadAcorde, readonly number[]>> = {
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  "7": [0, 4, 7, 10],
};
const pentatonicaDo: readonly number[] = [0, 2, 4, 7, 9];
const pentatonicaLa: readonly number[] = [9, 0, 2, 4, 7];
const pentatonicaRe: readonly number[] = [2, 4, 7, 9, 0];

export type ListaDeSecciones = readonly [SeccionLofi, ...SeccionLofi[]];

export const seccionesLofi: ListaDeSecciones = [
  {
    id: "noche-la-menor",
    tonalidad: "La menor",
    instrumento: "rhodes",
    pulsosPorMinuto: 72,
    escala: pentatonicaLa,
    progresion: [
      { raiz: 9, calidad: "m7" },
      { raiz: 2, calidad: "m7" },
      { raiz: 7, calidad: "7" },
      { raiz: 0, calidad: "maj7" },
    ],
    bateria: "completa",
  },
  {
    id: "tarde-do-mayor",
    tonalidad: "Do mayor",
    instrumento: "piano",
    pulsosPorMinuto: 76,
    escala: pentatonicaDo,
    progresion: [
      { raiz: 5, calidad: "maj7" },
      { raiz: 4, calidad: "m7" },
      { raiz: 2, calidad: "m7" },
      { raiz: 0, calidad: "maj7" },
    ],
    bateria: "suave",
  },
  {
    id: "paseo-do-mayor",
    tonalidad: "Do mayor",
    instrumento: "guitarra",
    pulsosPorMinuto: 74,
    escala: pentatonicaDo,
    progresion: [
      { raiz: 0, calidad: "maj7" },
      { raiz: 9, calidad: "m7" },
      { raiz: 2, calidad: "m7" },
      { raiz: 7, calidad: "7" },
    ],
    bateria: "completa",
  },
  {
    id: "cafe-re-menor",
    tonalidad: "Re menor",
    instrumento: "rhodes",
    pulsosPorMinuto: 78,
    escala: pentatonicaRe,
    progresion: [
      { raiz: 2, calidad: "m7" },
      { raiz: 7, calidad: "7" },
      { raiz: 4, calidad: "m7" },
      { raiz: 9, calidad: "m7" },
    ],
    bateria: "completa",
  },
  {
    id: "lluvia-do-mayor",
    tonalidad: "Do mayor",
    instrumento: "pad",
    pulsosPorMinuto: 70,
    escala: pentatonicaDo,
    progresion: [
      { raiz: 5, calidad: "maj7" },
      { raiz: 7, calidad: "7" },
      { raiz: 4, calidad: "m7" },
      { raiz: 9, calidad: "m7" },
    ],
    bateria: "suave",
  },
  {
    id: "ventana-la-menor",
    tonalidad: "La menor",
    instrumento: "piano",
    pulsosPorMinuto: 80,
    escala: pentatonicaLa,
    progresion: [
      { raiz: 9, calidad: "m7" },
      { raiz: 5, calidad: "maj7" },
      { raiz: 0, calidad: "maj7" },
      { raiz: 7, calidad: "7" },
    ],
    bateria: "suave",
  },
];

export type Generador = () => number;

export function crearGenerador(semilla: number): Generador {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function entero(generador: Generador, limite: number): number {
  return Math.floor(generador() * limite);
}

function elegir<T>(generador: Generador, lista: readonly [T, ...T[]]): T {
  return lista.at(entero(generador, lista.length)) ?? lista[0];
}

function barajar(generador: Generador, cantidad: number): number[] {
  const indices = Array.from({ length: cantidad }, (_, indice) => indice);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = entero(generador, i + 1);
    const a = indices[i] ?? 0;
    indices[i] = indices[j] ?? 0;
    indices[j] = a;
  }
  return indices;
}

export function crearSelectorDeSecciones(generador: Generador, cantidad: number): () => number {
  let bolsa: number[] = [];
  let ultimo = -1;
  return () => {
    if (bolsa.length === 0) {
      bolsa = barajar(generador, cantidad);
      if (bolsa.length > 1 && bolsa[0] === ultimo) {
        bolsa = [...bolsa.slice(1, 2), ...bolsa.slice(0, 1), ...bolsa.slice(2)];
      }
    }
    ultimo = bolsa.shift() ?? 0;
    return ultimo;
  };
}

export function notasDelAcorde(acorde: DefinicionAcorde): readonly number[] {
  const base = 43 + ((acorde.raiz - 43 + 120) % 12);
  return intervalos[acorde.calidad].map((intervalo) => base + 12 + intervalo);
}

export function bajoDelAcorde(acorde: DefinicionAcorde): number {
  return 36 + ((acorde.raiz - 36 + 120) % 12);
}

export function notasDeLaEscala(escala: readonly number[]): readonly number[] {
  return Array.from({ length: NOTA_MELODIA_ALTA - NOTA_MELODIA_BAJA + 1 }, (_, indice) => NOTA_MELODIA_BAJA + indice).filter((nota) => escala.includes(nota % 12));
}

function melodiaDeCompas(generador: Generador, disponibles: readonly number[], anterior: number): readonly (Melodia | null)[] {
  const pasos: (Melodia | null)[] = Array.from({ length: PASOS_POR_COMPAS }, () => null);
  if (generador() < 0.2) return pasos;
  let posicion = elegir(generador, [0, 0, 2, 4]);
  let indice = Math.max(0, disponibles.indexOf(anterior));
  while (posicion < PASOS_POR_COMPAS - 1) {
    const duracion = elegir(generador, [2, 3, 4, 4, 6]);
    indice = Math.min(disponibles.length - 1, Math.max(0, indice + elegir(generador, [-2, -1, -1, 0, 1, 1, 2])));
    const nota = disponibles.at(indice);
    if (nota !== undefined) pasos[posicion] = { nota, pasos: Math.min(duracion, PASOS_POR_COMPAS - posicion) };
    posicion += duracion + elegir(generador, [0, 0, 2, 4]);
    if (generador() < 0.25) break;
  }
  return pasos;
}

function golpesDelPaso(nivel: NivelBateria, indice: number, generador: Generador): readonly Golpe[] {
  const golpes: Golpe[] = [];
  if (nivel === "ninguna") return golpes;
  if (nivel === "completa") {
    if (indice === 0 || indice === 10 || (indice === 7 && generador() < 0.3)) golpes.push("kick");
    if (indice === 4 || indice === 12) golpes.push("snare");
    if (indice % 2 === 0) golpes.push("hat");
    return golpes;
  }
  if (indice === 0 || (indice === 10 && generador() < 0.5)) golpes.push("kick");
  if (indice === 4 || indice === 12) golpes.push("hat");
  return golpes;
}

function comping(instrumento: Instrumento, indice: number, notas: readonly number[], respiro: boolean, generador: Generador): Acorde | null {
  switch (instrumento) {
    case "rhodes":
      if (indice === 0) return { notas, pasos: respiro ? 10 : 6 };
      return indice === 10 && !respiro ? { notas, pasos: 5 } : null;
    case "piano":
      if (indice === 0) return { notas, pasos: respiro ? 14 : 12 };
      return indice === 8 && !respiro && generador() < 0.4 ? { notas: notas.slice(1, 3), pasos: 6 } : null;
    case "guitarra": {
      const posicion = [0, 3, 6, 8, 11, 14].indexOf(indice);
      if (posicion < 0 || (respiro && posicion > 1)) return null;
      const nota = notas.at([0, 1, 2, 3, 2, 1][posicion] ?? 0);
      return nota === undefined ? null : { notas: [nota], pasos: 4 };
    }
    case "pad":
      return indice === 0 ? { notas, pasos: PASOS_POR_COMPAS } : null;
  }
}

function patronDeBajo(instrumento: Instrumento): readonly number[] {
  switch (instrumento) {
    case "rhodes":
    case "guitarra":
      return [0, 6, 10];
    case "piano":
      return [0, 10];
    case "pad":
      return [0];
  }
}

export function crearSeccion(seccion: SeccionLofi, generador: Generador): readonly PasoLofi[] {
  const disponibles = notasDeLaEscala(seccion.escala);
  const patron = patronDeBajo(seccion.instrumento);
  const hayRespiro = generador() < 0.6;
  const compasDeRespiro = hayRespiro ? elegir(generador, [3, 7, 7]) : -1;
  const compasSinBateria = generador() < 0.4 ? 0 : -1;
  const melodias: (readonly (Melodia | null)[])[] = [];
  let anterior = disponibles.at(Math.floor(disponibles.length / 2)) ?? NOTA_MELODIA_BAJA;
  return Array.from({ length: COMPASES_POR_SECCION }, (_, compas) => {
    const acordeBase = seccion.progresion.at(compas % 4) ?? seccion.progresion[0];
    const notas = notasDelAcorde(acordeBase);
    const bajo = bajoDelAcorde(acordeBase);
    const respiro = compas === compasDeRespiro;
    const nivel: NivelBateria = respiro || compas === compasSinBateria ? "ninguna" : seccion.bateria;
    const repetida = compas >= 4 ? melodias.at(compas - 4) : undefined;
    const melodia = respiro ? [] : (repetida !== undefined && generador() < 0.5 ? repetida : melodiaDeCompas(generador, disponibles, anterior));
    melodias.push(melodia);
    anterior = melodia.find((paso) => paso !== null)?.nota ?? anterior;
    return Array.from({ length: PASOS_POR_COMPAS }, (_paso, indice): PasoLofi => ({
      bajo: patron.includes(indice) ? bajo : null,
      acorde: comping(seccion.instrumento, indice, notas, respiro, generador),
      melodia: melodia.at(indice) ?? null,
      golpes: golpesDelPaso(nivel, indice, generador),
    }));
  }).flat();
}

export function tempoEnPaso(anterior: number | null, seccion: number, indicePaso: number): number {
  if (anterior === null || indicePaso >= PASOS_POR_COMPAS) return seccion;
  return anterior + ((seccion - anterior) * indicePaso) / PASOS_POR_COMPAS;
}

export function duracionDelPasoLofi(pulsosPorMinuto: number, indicePaso: number): number {
  const base = 60 / pulsosPorMinuto / 4;
  return indicePaso % 2 === 0 ? base * (1 + SWING) : base * (1 - SWING);
}

export interface ReproductorLofi {
  siguiente: () => PasoReproducido;
}

export function crearReproductorLofi(semilla: number, secciones: ListaDeSecciones = seccionesLofi): ReproductorLofi {
  const generador = crearGenerador(semilla);
  const siguienteSeccion = crearSelectorDeSecciones(generador, secciones.length);
  let actual: SeccionLofi = secciones[0];
  let anterior: SeccionLofi | null = null;
  let pasos: readonly PasoLofi[] = [];
  let indice = PASOS_POR_SECCION;
  let numero = -1;
  return {
    siguiente: () => {
      if (indice >= PASOS_POR_SECCION) {
        anterior = numero < 0 ? null : actual;
        actual = secciones.at(siguienteSeccion()) ?? actual;
        pasos = crearSeccion(actual, generador);
        indice = 0;
        numero += 1;
      }
      const paso = pasos.at(indice) ?? { bajo: null, acorde: null, melodia: null, golpes: [] };
      const tempo = tempoEnPaso(anterior?.pulsosPorMinuto ?? null, actual.pulsosPorMinuto, indice);
      const resultado: PasoReproducido = {
        paso,
        duracion: duracionDelPasoLofi(tempo, indice),
        seccion: actual,
        numeroSeccion: numero,
        indicePaso: indice,
        inicioDeSeccion: indice === 0,
      };
      indice += 1;
      return resultado;
    },
  };
}
