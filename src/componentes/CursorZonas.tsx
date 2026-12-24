import { useEffect, useEffectEvent, useRef } from "react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import { acercar, programar, puntero, suscribirPuntero } from "../efectos/cuadroCompartido.ts";
import { Icono } from "./Icono.tsx";

type Zona = "anterior" | "siguiente";

interface Propiedades {
  escenario: RefObject<HTMLElement | null>;
  alAnterior: () => void;
  alSiguiente: () => void;
  reducido: boolean;
}

const BORDE_ZONA = 0.35;
const EXCLUIDOS = "button:not(.galeria-ampliar), a, video, input, summary, [role='tab'], dialog, .e3d-pestanas, .galeria-controles";

export function zonaDePuntero(relativo: number): Zona | null {
  if (relativo <= BORDE_ZONA) return "anterior";
  if (relativo >= 1 - BORDE_ZONA) return "siguiente";
  return null;
}

export default function CursorZonas({ escenario, alAnterior, alSiguiente, reducido }: Propiedades) {
  const flecha = useRef<HTMLDivElement>(null);
  const icono = useRef<HTMLSpanElement>(null);
  const anterior = useEffectEvent(alAnterior);
  const siguiente = useEffectEvent(alSiguiente);

  useEffect(() => {
    const contenedorNulo = escenario.current;
    const nodoNulo = flecha.current;
    if (contenedorNulo === null || nodoNulo === null) return;
    const contenedor: HTMLElement = contenedorNulo;
    const nodo: HTMLDivElement = nodoNulo;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const raiz = document.documentElement;
    let zona: Zona | null = null;
    let x = puntero.x;
    let y = puntero.y;
    let escala = 0;
    let velocidad = 0;
    let objetivo = 0;
    let cancelar: (() => void) | null = null;

    function calcular(clienteX: number, clienteY: number, destino: EventTarget | null): Zona | null {
      if (!(destino instanceof Element)) return null;
      const visual = [...contenedor.querySelectorAll(".escena-visual")].at(-1);
      if (visual === undefined) return null;
      const caja = visual.getBoundingClientRect();
      if (clienteX < caja.left || clienteX > caja.right || clienteY < caja.top || clienteY > caja.bottom) return null;
      if (document.querySelector("dialog[open]") !== null) return null;
      if (destino.closest(EXCLUIDOS) !== null) return null;
      return zonaDePuntero((clienteX - caja.left) / caja.width);
    }

    function tarea(): boolean {
      x = acercar(x, puntero.x, 0.4);
      y = acercar(y, puntero.y, 0.4);
      if (reducido) {
        escala = objetivo;
        velocidad = 0;
      } else {
        velocidad = (velocidad + (objetivo - escala) * 0.2) * 0.7;
        escala += velocidad;
      }
      nodo.style.transform = `translate3d(${(x - 36).toFixed(1)}px, ${(y - 36).toFixed(1)}px, 0) scale(${Math.max(escala, 0).toFixed(3)})`;
      const sigue = x !== puntero.x || y !== puntero.y || Math.abs(velocidad) > 0.002 || Math.abs(objetivo - escala) > 0.002;
      if (!sigue) cancelar = null;
      return sigue;
    }

    function fijar(nueva: Zona | null) {
      if (nueva === zona) return;
      if (zona === null && nueva !== null) {
        x = puntero.x;
        y = puntero.y;
        escala = reducido ? 1 : 0.4;
      }
      zona = nueva;
      objetivo = nueva === null ? 0 : 1;
      if (nueva === null) {
        delete raiz.dataset.cursorFlecha;
      } else {
        raiz.dataset.cursorFlecha = nueva;
        nodo.setAttribute("data-zona", nueva);
      }
      cancelar ??= programar(tarea);
    }

    function alMover(evento: PointerEvent) {
      if (evento.pointerType !== "mouse") {
        fijar(null);
        return;
      }
      fijar(calcular(evento.clientX, evento.clientY, evento.target));
      if (zona !== null) cancelar ??= programar(tarea);
    }

    function alHacerClic(evento: MouseEvent) {
      if (evento.detail === 0) return;
      const destino = calcular(evento.clientX, evento.clientY, evento.target);
      if (destino === null) return;
      evento.stopPropagation();
      evento.preventDefault();
      if (!reducido) icono.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      if (destino === "anterior") anterior();
      else siguiente();
    }

    function alDesplazar() {
      const bajo = document.elementFromPoint(puntero.x, puntero.y);
      fijar(calcular(puntero.x, puntero.y, bajo));
    }

    function soltar() {
      fijar(null);
    }

    function alCambiarVisibilidad() {
      if (document.hidden) fijar(null);
    }

    const dejar = suscribirPuntero(alMover);
    contenedor.addEventListener("click", alHacerClic, true);
    contenedor.addEventListener("pointerleave", soltar);
    window.addEventListener("blur", soltar);
    window.addEventListener("scroll", alDesplazar, { passive: true });
    document.documentElement.addEventListener("pointerleave", soltar);
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      dejar();
      contenedor.removeEventListener("click", alHacerClic, true);
      contenedor.removeEventListener("pointerleave", soltar);
      window.removeEventListener("blur", soltar);
      window.removeEventListener("scroll", alDesplazar);
      document.documentElement.removeEventListener("pointerleave", soltar);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      cancelar?.();
      delete raiz.dataset.cursorFlecha;
    };
  }, [escenario, reducido]);

  return createPortal(
    <div ref={flecha} className="cursor-flecha" aria-hidden="true">
      <span ref={icono} className="cursor-flecha-icono">
        <Icono nombre="flechaDerecha" tamano={30} />
      </span>
    </div>,
    document.body,
  );
}
