export const PAUSA_MINIMA_MS = 5000;
export const PAUSA_MAXIMA_MS = 8000;
export const LARGO_MAXIMO_EFECTO = 24;
export const MAXIMO_ANIMADAS = 12;

const SIMBOLOS = "01<>/{}[]#$%&*+=";

export function pausaEntreRafagas(azar: number): number {
  const acotado = Math.min(Math.max(azar, 0), 1);
  return Math.round(PAUSA_MINIMA_MS + acotado * (PAUSA_MAXIMA_MS - PAUSA_MINIMA_MS));
}

export function admiteEfecto(texto: string): boolean {
  return texto.length <= LARGO_MAXIMO_EFECTO;
}

export function hayCupo(activas: number): boolean {
  return activas < MAXIMO_ANIMADAS;
}

export function mezclarTexto(texto: string, resueltos: number, azar: () => number): string {
  let indice = 0;
  let resultado = "";
  for (const caracter of texto) {
    const esLetra = /[\p{L}\p{N}]/u.test(caracter);
    resultado += !esLetra || indice < resueltos ? caracter : (SIMBOLOS[Math.floor(azar() * SIMBOLOS.length)] ?? caracter);
    indice += 1;
  }
  return resultado;
}
