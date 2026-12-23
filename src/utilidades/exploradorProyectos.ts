import type { ResumenProyecto } from "../datos/resumenProyectos.ts";
import { PALABRAS_MAXIMAS_RESUMEN } from "../datos/resumenProyectos.ts";

export const INTERVALO_ROTACION_MS = 8000;
export const ESPERA_REANUDACION_MS = 8000;
export const DESPLAZAMIENTO_PARALLAX = 8;

export function contarPalabras(texto: string): number {
  return texto.replaceAll("**", "").trim().split(/\s+/u).filter((palabra) => palabra.length > 0).length;
}

export function resumenValido(resumen: ResumenProyecto): boolean {
  return [resumen.problema, resumen.solucion, resumen.resultado].every((linea) => contarPalabras(linea) <= PALABRAS_MAXIMAS_RESUMEN);
}

export function indiceCircular(indice: number, total: number): number {
  return ((indice % total) + total) % total;
}

export function indiceTrasTecla(tecla: string, actual: number, total: number): number | null {
  if (total <= 0) return null;
  switch (tecla) {
    case "ArrowDown":
    case "ArrowRight":
      return indiceCircular(actual + 1, total);
    case "ArrowUp":
    case "ArrowLeft":
      return indiceCircular(actual - 1, total);
    case "Home":
      return 0;
    case "End":
      return total - 1;
    default:
      return indiceDeNumero(tecla, total);
  }
}

export function indiceDeNumero(tecla: string, total: number): number | null {
  if (!/^[1-9]$/u.test(tecla)) return null;
  const indice = Number(tecla) - 1;
  return indice < total ? indice : null;
}

export function direccionDeCambio(anterior: number, siguiente: number): 1 | -1 {
  return siguiente >= anterior ? 1 : -1;
}

export function siguienteAutomatico(actual: number, total: number): number {
  return indiceCircular(actual + 1, total);
}

export interface CondicionesRotacion {
  movimientoReducido: boolean;
  pausaPermanente: boolean;
  interaccionReciente: boolean;
  punteroEnEscenario: boolean;
  focoEnEscenario: boolean;
  enPantalla: boolean;
  pestanaVisible: boolean;
}

export function rotacionActiva(condiciones: CondicionesRotacion): boolean {
  return (
    !condiciones.movimientoReducido &&
    !condiciones.pausaPermanente &&
    !condiciones.interaccionReciente &&
    !condiciones.punteroEnEscenario &&
    !condiciones.focoEnEscenario &&
    condiciones.enPantalla &&
    condiciones.pestanaVisible
  );
}

export function avanzarProgreso(progreso: number, milisegundos: number, activa: boolean): number {
  if (!activa) return progreso;
  return Math.min(progreso + Math.max(milisegundos, 0) / INTERVALO_ROTACION_MS, 1);
}

export interface Reanudador {
  registrar: () => void;
  cancelar: () => void;
}

export function crearReanudador(espera: number, alCambiar: (enPausa: boolean) => void): Reanudador {
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  return {
    registrar() {
      if (temporizador !== undefined) clearTimeout(temporizador);
      alCambiar(true);
      temporizador = setTimeout(() => {
        temporizador = undefined;
        alCambiar(false);
      }, espera);
    },
    cancelar() {
      if (temporizador !== undefined) clearTimeout(temporizador);
      temporizador = undefined;
    },
  };
}

export function hashDeProyecto(id: string): string {
  return `#proyectos/${id}`;
}

export function idDesdeHash(hash: string, ids: readonly string[]): string | null {
  const limpio = hash.replace(/^#/u, "");
  const candidato = limpio.startsWith("proyectos/") ? limpio.slice("proyectos/".length) : limpio.startsWith("proyecto-") ? limpio.slice("proyecto-".length) : null;
  if (candidato === null) return null;
  return ids.includes(candidato) ? candidato : null;
}

export function desplazamientoParallax(posicion: number, tamano: number): number {
  if (tamano <= 0) return 0;
  const relativo = Math.min(Math.max(posicion / tamano, 0), 1) - 0.5;
  return Number((relativo * 2 * DESPLAZAMIENTO_PARALLAX).toFixed(2));
}

export function valorContado(avance: number, final: number): number {
  const acotado = Math.min(Math.max(avance, 0), 1);
  const suavizado = 1 - (1 - acotado) ** 3;
  return Math.round(final * suavizado);
}

export function abrirProyectoEnExplorador(id: string): void {
  window.location.hash = hashDeProyecto(id);
}
