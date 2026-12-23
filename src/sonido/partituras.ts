import type { NombrePista } from "./catalogo.ts";

export type Golpe = "kick" | "snare" | "hat" | "tick";

export interface Acorde {
  notas: readonly number[];
  pasos: number;
}

export interface PasoPista {
  bajo: number | null;
  arpegio: number | null;
  acorde: Acorde | null;
  golpes: readonly Golpe[];
}

export interface Partitura {
  pulsosPorMinuto: number;
  pasosPorPulso: number;
  swing: number;
  pasos: readonly PasoPista[];
}

export type PistaGenerada = Exclude<NombrePista, "videojuego">;

const COMPASES = 4;
const PASOS_POR_COMPAS = 16;

const raicesAmFCG = [45, 41, 48, 43];

const acordesAmbiental: readonly (readonly number[])[] = [
  [45, 57, 60, 64],
  [41, 57, 60, 65],
  [48, 55, 60, 64],
  [43, 55, 59, 62],
];

const triadasSynthwave: readonly (readonly number[])[] = [
  [57, 60, 64],
  [53, 57, 60],
  [60, 64, 67],
  [55, 59, 62],
];
const recorridoSynthwave: readonly number[] = [0, 1, 2, 1];

const acordesLofi: readonly (readonly number[])[] = [
  [57, 60, 64, 67],
  [57, 60, 62, 65],
  [55, 59, 62, 65],
  [55, 59, 64, 67],
];
const raicesLofi = [45, 50, 43, 48];

const raicesMinimal = [45, 45, 43, 41];
const ticksMinimal: readonly (readonly number[])[] = [
  [3, 7, 10, 14],
  [2, 5, 11, 13],
  [3, 6, 10, 15],
  [1, 7, 9, 14],
];

function paso(parcial: Partial<PasoPista> = {}): PasoPista {
  return { bajo: null, arpegio: null, acorde: null, golpes: [], ...parcial };
}

function porCompas(construir: (compas: number, indice: number) => PasoPista): readonly PasoPista[] {
  return Array.from({ length: COMPASES * PASOS_POR_COMPAS }, (_, global) => construir(Math.floor(global / PASOS_POR_COMPAS), global % PASOS_POR_COMPAS));
}

function ambiental(): Partitura {
  const pasos = Array.from({ length: 32 }, (_, indice) => {
    const notas = acordesAmbiental.at(indice / 8);
    return indice % 8 === 0 && notas !== undefined ? paso({ acorde: { notas, pasos: 8 } }) : paso();
  });
  return { pulsosPorMinuto: 60, pasosPorPulso: 1, swing: 0, pasos };
}

function synthwave(): Partitura {
  const pasos = porCompas((compas, indice) => {
    const triada = triadasSynthwave.at(compas) ?? [];
    const raiz = raicesAmFCG.at(compas) ?? 45;
    const golpes: Golpe[] = [];
    if (indice % 4 === 0) golpes.push("kick");
    if (indice % 4 === 2) golpes.push("hat");
    return paso({
      bajo: indice % 2 === 0 ? raiz + (indice % 4 === 0 ? 0 : 12) : null,
      arpegio: (triada.at(recorridoSynthwave.at(indice % 4) ?? 0) ?? 0) + 12,
      acorde: indice === 0 ? { notas: triada, pasos: PASOS_POR_COMPAS } : null,
      golpes,
    });
  });
  return { pulsosPorMinuto: 100, pasosPorPulso: 4, swing: 0, pasos };
}

function lofi(): Partitura {
  const pasos = porCompas((compas, indice) => {
    const notas = acordesLofi.at(compas) ?? [];
    const raiz = raicesLofi.at(compas) ?? 45;
    const golpes: Golpe[] = [];
    if (indice === 0 || indice === 10) golpes.push("kick");
    if (indice === 4 || indice === 12) golpes.push("snare");
    if (indice % 2 === 0) golpes.push("hat");
    let acorde: Acorde | null = null;
    if (indice === 0) acorde = { notas, pasos: 6 };
    if (indice === 10) acorde = { notas, pasos: 5 };
    return paso({ bajo: [0, 6, 10].includes(indice) ? raiz : null, acorde, golpes });
  });
  return { pulsosPorMinuto: 78, pasosPorPulso: 4, swing: 0.14, pasos };
}

function minimal(): Partitura {
  const pasos = porCompas((compas, indice) =>
    paso({
      bajo: indice % 2 === 0 ? (raicesMinimal.at(compas) ?? 45) : null,
      acorde: compas === 0 && indice === 0 ? { notas: [57], pasos: COMPASES * PASOS_POR_COMPAS } : null,
      golpes: ticksMinimal.at(compas)?.includes(indice) ? ["tick"] : [],
    }),
  );
  return { pulsosPorMinuto: 110, pasosPorPulso: 4, swing: 0, pasos };
}

export function crearPartituraDe(nombre: PistaGenerada): Partitura {
  switch (nombre) {
    case "ambiental":
      return ambiental();
    case "synthwave":
      return synthwave();
    case "lofi":
      return lofi();
    case "minimal":
      return minimal();
  }
}

export function duracionBase(partitura: Partitura): number {
  return 60 / partitura.pulsosPorMinuto / partitura.pasosPorPulso;
}

export function duracionDelPaso(partitura: Partitura, indice: number): number {
  const base = duracionBase(partitura);
  return indice % 2 === 0 ? base * (1 + partitura.swing) : base * (1 - partitura.swing);
}
