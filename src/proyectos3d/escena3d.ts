import type { Captura } from "../datos/contenido.ts";

export interface Caja {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Inclinacion {
  rotX: number;
  rotY: number;
}

export function esMovil(captura: Captura): boolean {
  return captura.src.includes("-movil") || captura.alto / captura.ancho > 1.6;
}

export function partirCapturas(capturas: readonly Captura[]): { principales: readonly Captura[]; moviles: readonly Captura[] } {
  return { principales: capturas.filter((captura) => !esMovil(captura)), moviles: capturas.filter(esMovil) };
}

export function indicePrincipal(capturas: readonly Captura[], indice: number): number {
  let posicion = 0;
  let encontrada = 0;
  for (const [i, captura] of capturas.entries()) {
    if (esMovil(captura)) continue;
    if (i <= indice) encontrada = posicion;
    posicion += 1;
  }
  return encontrada;
}

export function inclinacionDePuntero(x: number, y: number, caja: Caja, maximo: number): Inclinacion {
  const nx = Math.min(Math.max(((x - caja.left) / caja.width) * 2 - 1, -1), 1);
  const ny = Math.min(Math.max(((y - caja.top) / caja.height) * 2 - 1, -1), 1);
  return { rotX: -ny * maximo, rotY: nx * maximo };
}

export function estaDentro(x: number, y: number, caja: Caja): boolean {
  return x >= caja.left && x <= caja.left + caja.width && y >= caja.top && y <= caja.top + caja.height;
}

export function pasoDeCarrusel(total: number): number {
  return total <= 0 ? 0 : Math.min(360 / total, 52);
}

export function anguloDeCarrusel(indice: number, total: number): number {
  return -indice * pasoDeCarrusel(total);
}

export function radioDeCarrusel(anchoPanel: number, total: number): number {
  const paso = pasoDeCarrusel(total);
  return total < 2 ? anchoPanel : anchoPanel / 2 / Math.tan((paso / 2) * (Math.PI / 180));
}

export function maximoDeInclinacion(variante: "a" | "b" | "c"): number {
  if (variante === "c") return 7;
  if (variante === "b") return 5;
  return 6;
}

export const INCLINACION_EN_REPOSO = 8;
