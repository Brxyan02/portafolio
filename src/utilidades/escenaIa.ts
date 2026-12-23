export type ParteEscena = "nucleo" | "agentes" | "orbita-lejana" | "reglas" | "hooks" | "pruebas" | "skills" | "mcp" | "harness";

export interface Anillo {
  id: ParteEscena;
  etiqueta: string;
  radio: number;
  angulo: number;
}

export interface AgenteOrbital {
  nombre: string;
  radio: number;
  angulo: number;
  duracion: number;
  parte: ParteEscena;
}

export const ANILLOS: readonly Anillo[] = [
  { id: "reglas", etiqueta: "Reglas", radio: 70, angulo: 205 },
  { id: "hooks", etiqueta: "Hooks", radio: 100, angulo: 330 },
  { id: "pruebas", etiqueta: "Pruebas", radio: 130, angulo: 45 },
  { id: "skills", etiqueta: "Skills", radio: 160, angulo: 150 },
  { id: "mcp", etiqueta: "MCP", radio: 190, angulo: 265 },
  { id: "harness", etiqueta: "Harness", radio: 220, angulo: 20 },
];

export const AGENTES: readonly AgenteOrbital[] = [
  { nombre: "Claude Code", radio: 85, angulo: 20, duracion: 42, parte: "agentes" },
  { nombre: "Codex", radio: 145, angulo: 140, duracion: 58, parte: "agentes" },
  { nombre: "OpenCode", radio: 175, angulo: 250, duracion: 74, parte: "agentes" },
  { nombre: "Antigravity", radio: 205, angulo: 60, duracion: 96, parte: "orbita-lejana" },
];

export const INCLINACION_MAXIMA = 8;
export const ARRASTRE_MAXIMO = 30;
export const VELOCIDAD_RAPIDA = 2.6;

export interface Resaltado {
  partes: readonly ParteEscena[];
  rapido: boolean;
}

const TODAS: readonly ParteEscena[] = ["nucleo", "agentes", "orbita-lejana", "reglas", "hooks", "pruebas", "skills", "mcp", "harness"];

const resaltados: readonly Resaltado[] = [
  { partes: ["nucleo", "agentes", "orbita-lejana"], rapido: false },
  { partes: ["orbita-lejana"], rapido: false },
  { partes: ["reglas", "hooks", "pruebas"], rapido: false },
  { partes: TODAS, rapido: true },
];

export function resaltadoDe(concepto: number): Resaltado {
  return resaltados.at(concepto) ?? { partes: TODAS, rapido: false };
}

export function estaResaltada(partes: readonly ParteEscena[], parte: ParteEscena): boolean {
  return partes.includes(parte);
}

function acotar(valor: number, limite: number): number {
  return Math.min(Math.max(valor, -limite), limite);
}

export function inclinacionHaciaPuntero(x: number, y: number, ancho: number, alto: number): { rx: number; ry: number } {
  if (ancho <= 0 || alto <= 0) return { rx: 0, ry: 0 };
  const relativoX = Math.min(Math.max(x / ancho, 0), 1) - 0.5;
  const relativoY = Math.min(Math.max(y / alto, 0), 1) - 0.5;
  return {
    rx: Number((-relativoY * 2 * INCLINACION_MAXIMA).toFixed(2)),
    ry: Number((relativoX * 2 * INCLINACION_MAXIMA).toFixed(2)),
  };
}

export function arrastreAcotado(inicial: number, desplazamiento: number): number {
  return acotar(inicial + desplazamiento * 0.3, ARRASTRE_MAXIMO);
}

export function suavizar(actual: number, objetivo: number): number {
  const diferencia = objetivo - actual;
  return Math.abs(diferencia) < 0.02 ? objetivo : actual + diferencia * 0.12;
}
