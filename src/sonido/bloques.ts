import { crearGenerador, crearSelectorDeSecciones } from "./lofi.ts";
import type { Generador } from "./lofi.ts";

export interface AcordeBloques {
  nombre: string;
  notas: readonly number[];
}

export interface SeccionBloques {
  id: string;
  tonalidad: string;
  pulsosPorMinuto: number;
  progresion: readonly [AcordeBloques, AcordeBloques, AcordeBloques, AcordeBloques];
}

export interface NotaDeFrase {
  paso: number;
  nota: number;
  pasos: number;
}

export interface Frase {
  notas: readonly NotaDeFrase[];
  campanilla: { paso: number; nota: number } | null;
}

export interface PasoBloques {
  acorde: { notas: readonly number[]; pasos: number } | null;
  melodia: { nota: number; pasos: number } | null;
  campanilla: number | null;
}

export interface BloqueReproducido {
  paso: PasoBloques;
  duracion: number;
  seccion: SeccionBloques;
  numeroSeccion: number;
  inicioDeSeccion: boolean;
}

export const PASOS_POR_COMPAS_BLOQUES = 8;
export const PASOS_POR_ACORDE = 16;
export const PASOS_POR_SECCION_BLOQUES = PASOS_POR_ACORDE * 4;
export const TEMPO_MINIMO_BLOQUES = 56;
export const TEMPO_MAXIMO_BLOQUES = 64;
export const escalaBloques: readonly number[] = [0, 2, 4, 5, 7, 9, 11];

const NOTA_BAJA = 67;
const NOTA_ALTA = 84;
const NOTA_CAMPANILLA_BAJA = 79;

const cmaj9: AcordeBloques = { nombre: "Cmaj9", notas: [36, 55, 59, 62, 64] };
const fmaj7s11: AcordeBloques = { nombre: "Fmaj7#11", notas: [41, 57, 60, 64, 71] };
const am9: AcordeBloques = { nombre: "Am9", notas: [45, 55, 60, 64, 71] };
const gsus: AcordeBloques = { nombre: "Gsus", notas: [43, 55, 60, 62, 67] };

export type ListaDeSeccionesBloques = readonly [SeccionBloques, ...SeccionBloques[]];

export const seccionesBloques: ListaDeSeccionesBloques = [
  { id: "amanecer-do-mayor", tonalidad: "Do mayor", pulsosPorMinuto: 60, progresion: [cmaj9, fmaj7s11, am9, gsus] },
  { id: "pradera-fa-lidio", tonalidad: "Fa lidio", pulsosPorMinuto: 56, progresion: [fmaj7s11, gsus, cmaj9, fmaj7s11] },
  { id: "colina-do-mayor", tonalidad: "Do mayor", pulsosPorMinuto: 62, progresion: [am9, fmaj7s11, cmaj9, gsus] },
  { id: "lago-fa-lidio", tonalidad: "Fa lidio", pulsosPorMinuto: 58, progresion: [fmaj7s11, am9, gsus, cmaj9] },
  { id: "cueva-do-mayor", tonalidad: "Do mayor", pulsosPorMinuto: 64, progresion: [cmaj9, am9, fmaj7s11, gsus] },
];

function entero(generador: Generador, limite: number): number {
  return Math.floor(generador() * limite);
}

function elegir<T>(generador: Generador, lista: readonly [T, ...T[]]): T {
  return lista.at(entero(generador, lista.length)) ?? lista[0];
}

export function notasDeMelodia(): readonly number[] {
  return Array.from({ length: NOTA_ALTA - NOTA_BAJA + 1 }, (_, indice) => NOTA_BAJA + indice).filter((nota) => escalaBloques.includes(nota % 12));
}

function notasDelAcordeEnRango(acorde: AcordeBloques): readonly number[] {
  return notasDeMelodia().filter((nota) => acorde.notas.some((base) => base % 12 === nota % 12));
}

function generarFrase(generador: Generador, acorde: AcordeBloques, evitarSilencio: boolean): Frase {
  if (!evitarSilencio && generador() < 0.2) return { notas: [], campanilla: null };
  const disponibles = notasDeMelodia();
  const tonos = notasDelAcordeEnRango(acorde);
  const cantidad = elegir(generador, [1, 2, 2, 3]);
  const inicial = tonos.at(entero(generador, tonos.length)) ?? NOTA_BAJA;
  let indice = Math.max(0, disponibles.indexOf(inicial));
  let paso = elegir(generador, [0, 2, 4]);
  const notas: NotaDeFrase[] = [];
  for (let i = 0; i < cantidad && paso < PASOS_POR_ACORDE - 2; i += 1) {
    const nota = disponibles.at(indice);
    const duracion = elegir(generador, [4, 6, 8]);
    if (nota !== undefined) notas.push({ paso, nota, pasos: duracion });
    paso += elegir(generador, [4, 5, 6, 7]);
    indice = Math.min(disponibles.length - 1, Math.max(0, indice + elegir(generador, [-3, -2, -1, 1, 2, 3])));
  }
  const alturas = disponibles.filter((nota) => nota >= NOTA_CAMPANILLA_BAJA);
  const campanilla = generador() < 0.3 ? { paso: elegir(generador, [8, 10, 12]), nota: alturas.at(entero(generador, alturas.length)) ?? NOTA_ALTA } : null;
  return { notas, campanilla };
}

function claveDeFrase(frase: Frase): string {
  return JSON.stringify(frase);
}

export function crearFrase(generador: Generador, acorde: AcordeBloques, anterior: Frase | null): Frase {
  const claveAnterior = anterior === null ? null : claveDeFrase(anterior);
  const evitarSilencio = anterior?.notas.length === 0;
  for (let intento = 0; intento < 12; intento += 1) {
    const frase = generarFrase(generador, acorde, evitarSilencio);
    if (claveDeFrase(frase) !== claveAnterior) return frase;
  }
  const respaldo = generarFrase(generador, acorde, true);
  const primera = respaldo.notas.at(0);
  if (primera === undefined || claveDeFrase(respaldo) !== claveAnterior) return respaldo;
  const disponibles = notasDeMelodia();
  const alterna = disponibles.find((nota) => nota !== primera.nota) ?? primera.nota;
  return { ...respaldo, notas: [{ ...primera, nota: alterna }, ...respaldo.notas.slice(1)] };
}

export interface SeccionGeneradaBloques {
  pasos: readonly PasoBloques[];
  frases: readonly Frase[];
}

export function crearSeccionBloques(seccion: SeccionBloques, generador: Generador, anterior: Frase | null): SeccionGeneradaBloques {
  const frases: Frase[] = [];
  const pasos: PasoBloques[] = [];
  let previa = anterior;
  for (const acorde of seccion.progresion) {
    const frase = crearFrase(generador, acorde, previa);
    frases.push(frase);
    previa = frase;
    for (let indice = 0; indice < PASOS_POR_ACORDE; indice += 1) {
      const nota = frase.notas.find((candidata) => candidata.paso === indice);
      pasos.push({
        acorde: indice === 0 ? { notas: acorde.notas, pasos: PASOS_POR_ACORDE } : null,
        melodia: nota === undefined ? null : { nota: nota.nota, pasos: nota.pasos },
        campanilla: frase.campanilla?.paso === indice ? frase.campanilla.nota : null,
      });
    }
  }
  return { pasos, frases };
}

export function tempoEnPasoBloques(anterior: number | null, seccion: number, indicePaso: number): number {
  if (anterior === null || indicePaso >= PASOS_POR_COMPAS_BLOQUES) return seccion;
  return anterior + ((seccion - anterior) * indicePaso) / PASOS_POR_COMPAS_BLOQUES;
}

export function duracionDelPasoBloques(pulsosPorMinuto: number): number {
  return 60 / pulsosPorMinuto / 2;
}

export interface ReproductorBloques {
  siguiente: () => BloqueReproducido;
}

export function crearReproductorBloques(semilla: number, secciones: ListaDeSeccionesBloques = seccionesBloques): ReproductorBloques {
  const generador = crearGenerador(semilla);
  const siguienteSeccion = crearSelectorDeSecciones(generador, secciones.length);
  let actual: SeccionBloques = secciones[0];
  let anterior: SeccionBloques | null = null;
  let pasos: readonly PasoBloques[] = [];
  let ultimaFrase: Frase | null = null;
  let indice = PASOS_POR_SECCION_BLOQUES;
  let numero = -1;
  return {
    siguiente: () => {
      if (indice >= PASOS_POR_SECCION_BLOQUES) {
        anterior = numero < 0 ? null : actual;
        actual = secciones.at(siguienteSeccion()) ?? actual;
        const generada = crearSeccionBloques(actual, generador, ultimaFrase);
        pasos = generada.pasos;
        ultimaFrase = generada.frases.at(-1) ?? ultimaFrase;
        indice = 0;
        numero += 1;
      }
      const paso = pasos.at(indice) ?? { acorde: null, melodia: null, campanilla: null };
      const tempo = tempoEnPasoBloques(anterior?.pulsosPorMinuto ?? null, actual.pulsosPorMinuto, indice);
      const resultado: BloqueReproducido = { paso, duracion: duracionDelPasoBloques(tempo), seccion: actual, numeroSeccion: numero, inicioDeSeccion: indice === 0 };
      indice += 1;
      return resultado;
    },
  };
}
