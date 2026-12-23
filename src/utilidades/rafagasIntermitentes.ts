export const LARGO_MAXIMO_EFECTO = 24;
export const MAXIMO_ANIMADAS = 12;
export const MAXIMO_LETRAS_QUE_FALLAN = 2;

export function admiteEfecto(texto: string): boolean {
  return texto.length <= LARGO_MAXIMO_EFECTO;
}

export function hayCupo(activas: number): boolean {
  return activas < MAXIMO_ANIMADAS;
}

export function semilla(texto: string): number {
  let hash = 2166136261;
  for (const caracter of texto) {
    hash ^= caracter.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function duracionDeCiclo(texto: string): number {
  return 9 + (semilla(`ciclo-${texto}`) % 3000) / 1000;
}

export function faseDeCiclo(texto: string): number {
  return (semilla(`fase-${texto}`) % 9000) / 1000;
}

export function letrasQueFallan(texto: string): number[] {
  const candidatas = Array.from(texto).flatMap((letra, indice) => (letra === " " ? [] : [indice]));
  if (candidatas.length === 0) return [];
  const primera = candidatas[semilla(`a-${texto}`) % candidatas.length] ?? 0;
  if (candidatas.length < 6) return [primera];
  const restantes = candidatas.filter((indice) => indice !== primera);
  const segunda = restantes[semilla(`b-${texto}`) % restantes.length] ?? primera;
  return [primera, segunda];
}

export function desfaseDeLetra(posicion: number, total: number, ciclo: number): number {
  return (posicion * ciclo) / Math.max(total, 1);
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
