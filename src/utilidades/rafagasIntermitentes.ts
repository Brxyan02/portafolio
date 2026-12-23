export const PAUSA_MINIMA_MS = 4000;
export const PAUSA_MAXIMA_MS = 7000;
export const DURACION_RAFAGA_MS = 260;
export const LARGO_MAXIMO_EFECTO = 24;
export const MAXIMO_ANIMADAS = 12;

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

export function retrasoDe(texto: string): number {
  let hash = 2166136261;
  for (const caracter of texto) {
    hash ^= caracter.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 4000) / 1000;
}

export function contrasteEntre(primero: readonly [number, number, number], segundo: readonly [number, number, number]): number {
  const luminancia = (color: readonly [number, number, number]) => {
    const [r, g, b] = color.map((canal) => {
      const valor = canal / 255;
      return valor <= 0.03928 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  };
  const [claro, oscuro] = [luminancia(primero), luminancia(segundo)].sort((a, b) => b - a);
  return ((claro ?? 0) + 0.05) / ((oscuro ?? 0) + 0.05);
}
