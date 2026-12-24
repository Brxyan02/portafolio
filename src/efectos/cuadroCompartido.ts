export interface PosicionPuntero {
  x: number;
  y: number;
  dentro: boolean;
  instante: number;
}

export type Tarea = (ahora: number) => boolean;

export const puntero: PosicionPuntero = { x: -1000, y: -1000, dentro: false, instante: 0 };

const tareas = new Set<Tarea>();
const alMoverOyentes = new Set<(evento: PointerEvent) => void>();
let cuadro = 0;
let instalado = false;

function bucle(ahora: number) {
  cuadro = 0;
  for (const tarea of [...tareas]) {
    if (!tarea(ahora)) tareas.delete(tarea);
  }
  if (tareas.size > 0) cuadro = requestAnimationFrame(bucle);
}

export function programar(tarea: Tarea): () => void {
  tareas.add(tarea);
  if (cuadro === 0) cuadro = requestAnimationFrame(bucle);
  return () => {
    tareas.delete(tarea);
  };
}

function alMover(evento: PointerEvent) {
  puntero.x = evento.clientX;
  puntero.y = evento.clientY;
  puntero.dentro = true;
  puntero.instante = performance.now();
  for (const oyente of alMoverOyentes) oyente(evento);
}

function alSalir() {
  puntero.dentro = false;
}

export function suscribirPuntero(oyente: (evento: PointerEvent) => void): () => void {
  alMoverOyentes.add(oyente);
  if (!instalado) {
    instalado = true;
    document.addEventListener("pointermove", alMover, { passive: true });
    document.documentElement.addEventListener("pointerleave", alSalir);
  }
  return () => {
    alMoverOyentes.delete(oyente);
    if (alMoverOyentes.size === 0 && instalado) {
      instalado = false;
      document.removeEventListener("pointermove", alMover);
      document.documentElement.removeEventListener("pointerleave", alSalir);
    }
  };
}

export function acercar(actual: number, objetivo: number, factor: number): number {
  const siguiente = actual + (objetivo - actual) * factor;
  return Math.abs(objetivo - siguiente) < 0.01 ? objetivo : siguiente;
}
