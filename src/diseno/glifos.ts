export const GLIFOS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789<>+=*/#$%&";
export const DURACION_REVELADO_MS = 850;
export const VENTANA_LETRA_MS = 320;
export const PASOS_DE_GLIFO = 3;

export type FaseLetra = "oculta" | "glifo" | "final";

export function inicioDeLetra(indice: number, total: number): number {
  if (total <= 1) return 0;
  return (indice / (total - 1)) * (DURACION_REVELADO_MS - VENTANA_LETRA_MS);
}

export function faseDeLetra(indice: number, total: number, tiempo: number): FaseLetra {
  const inicio = inicioDeLetra(indice, total);
  if (tiempo < inicio) return "oculta";
  if (tiempo < inicio + VENTANA_LETRA_MS) return "glifo";
  return "final";
}

export function glifoAleatorio(semilla: number): string {
  const mezcla = Math.imul(semilla ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const indice = (mezcla ^ (mezcla >>> 13)) % GLIFOS.length;
  return GLIFOS.charAt(indice);
}

export function glifoDeLetra(indice: number, total: number, tiempo: number): string {
  const paso = Math.min(Math.floor(((tiempo - inicioDeLetra(indice, total)) / VENTANA_LETRA_MS) * PASOS_DE_GLIFO), PASOS_DE_GLIFO - 1);
  return glifoAleatorio(indice * 31 + Math.max(paso, 0) * 977 + 7);
}

export function semillaDeTexto(texto: string): number {
  let valor = 17;
  for (const caracter of texto) valor = (Math.imul(valor, 31) + (caracter.codePointAt(0) ?? 0)) >>> 0;
  return valor;
}

export interface ColumnaLluvia {
  x: number;
  duracion: number;
  retraso: number;
  texto: string;
}

export function columnasDeLluvia(semilla: number, cantidad: number, largo = 14): readonly ColumnaLluvia[] {
  return Array.from({ length: Math.min(cantidad, 8) }, (_, columna) => {
    const base = semilla + columna * 1013;
    const texto = Array.from({ length: largo }, (__, fila) => glifoAleatorio(base + fila * 53)).join("\n");
    return {
      x: 52 + ((columna * 47 + (semilla % 13)) % 46),
      duracion: 11 + ((base >>> 3) % 7),
      retraso: -((base >>> 5) % 12),
      texto,
    };
  });
}

export function pausaDeCorrupcion(semilla: number, azar: number): number {
  return 8000 + (semilla % 2500) + azar * 1500;
}
