export const PULSOS_POR_MINUTO = 108;
export const PASOS_POR_COMPAS = 16;

export interface Paso {
  bajo: number | null;
  arpegio: number | null;
  melodia: number | null;
}

interface Compas {
  bajo: number;
  acorde: readonly [number, number, number, number];
  melodia: readonly (number | null)[];
}

export const clasesDeNotaPentatonica: readonly number[] = [9, 0, 2, 4, 7];

const _ = null;

const compases: readonly Compas[] = [
  { bajo: 45, acorde: [57, 60, 64, 69], melodia: [76, _, _, _, 74, _, 72, _, 69, _, _, _, _, _, _, _] },
  { bajo: 41, acorde: [53, 57, 60, 65], melodia: [72, _, _, _, 74, _, 76, _, 74, _, _, _, 72, _, _, _] },
  { bajo: 48, acorde: [60, 64, 67, 72], melodia: [79, _, _, _, 76, _, _, _, 74, _, 72, _, 74, _, _, _] },
  { bajo: 43, acorde: [55, 59, 62, 67], melodia: [76, _, 74, _, 72, _, _, _, 69, _, _, _, _, _, _, _] },
];

const recorridoArpegio: readonly number[] = [0, 1, 2, 3, 2, 1, 2, 1];

export function frecuenciaDeNota(nota: number): number {
  return 440 * 2 ** ((nota - 69) / 12);
}

export function duracionDePaso(pulsosPorMinuto: number = PULSOS_POR_MINUTO): number {
  return 60 / pulsosPorMinuto / 4;
}

export function crearPartitura(): readonly Paso[] {
  return compases.flatMap((compas) =>
    Array.from({ length: PASOS_POR_COMPAS }, (_paso, indice): Paso => {
      const esPulso = indice % 4 === 0;
      const esContratiempo = indice % 8 === 6;
      const esCorchea = indice % 2 === 0;
      const nota = recorridoArpegio.at((indice / 2) % recorridoArpegio.length) ?? 0;
      return {
        bajo: esPulso ? compas.bajo : esContratiempo ? compas.bajo + 12 : null,
        arpegio: esCorchea ? (compas.acorde.at(nota) ?? null) : null,
        melodia: compas.melodia.at(indice) ?? null,
      };
    }),
  );
}
