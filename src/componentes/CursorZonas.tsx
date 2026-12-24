import { useEffect, useEffectEvent, useRef } from "react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import { acercar, programar, puntero, suscribirPuntero } from "../efectos/cuadroCompartido.ts";
import { Icono } from "./Icono.tsx";

type Zona = "anterior" | "siguiente";

interface Propiedades {
  raiz: RefObject<HTMLElement | null>;
  alCambiar: (delta: 1 | -1) => void;
  reducido: boolean;
}

export default function CursorZonas({ raiz, alCambiar, reducido }: Propiedades) {
  const flecha = useRef<HTMLDivElement>(null);
  const icono = useRef<HTMLSpanElement>(null);
  const cambiar = useEffectEvent(alCambiar);

  useEffect(() => {
    const contenedorNulo = raiz.current;
    const nodoNulo = flecha.current;
    if (contenedorNulo === null || nodoNulo === null) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const contenedor: HTMLElement = contenedorNulo;
    const nodo: HTMLDivElement = nodoNulo;
    const documento = document.documentElement;
    const zonas = [...contenedor.querySelectorAll<HTMLElement>(".zona-lateral")];
    let zona: Zona | null = null;
    let x = puntero.x;
    let y = puntero.y;
    let escala = 0;
    let velocidad = 0;
    let objetivo = 0;
    let cancelar: (() => void) | null = null;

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
        delete documento.dataset.cursorFlecha;
        delete contenedor.dataset.borde;
      } else {
        documento.dataset.cursorFlecha = nueva;
        contenedor.dataset.borde = nueva;
        nodo.setAttribute("data-zona", nueva);
      }
      cancelar ??= programar(tarea);
    }

    function zonaDe(elemento: Element | null): Zona | null {
      const lado = elemento?.closest<HTMLElement>(".zona-lateral")?.dataset.zona;
      return lado === "anterior" || lado === "siguiente" ? lado : null;
    }

    function alMover(evento: PointerEvent) {
      if (evento.pointerType !== "mouse") {
        fijar(null);
        return;
      }
      if (zona !== null) cancelar ??= programar(tarea);
    }

    function alEntrar(evento: PointerEvent) {
      if (evento.pointerType !== "mouse") return;
      fijar(zonaDe(evento.currentTarget instanceof Element ? evento.currentTarget : null));
    }

    function alHacerClic(evento: MouseEvent) {
      const destino = zonaDe(evento.currentTarget instanceof Element ? evento.currentTarget : null);
      if (destino === null) return;
      if (!reducido) icono.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      cambiar(destino === "anterior" ? -1 : 1);
    }

    function alDesplazar() {
      fijar(zonaDe(document.elementFromPoint(puntero.x, puntero.y)));
    }

    function soltar() {
      fijar(null);
    }

    function alCambiarVisibilidad() {
      if (document.hidden) fijar(null);
    }

    const dejar = suscribirPuntero(alMover);
    for (const elemento of zonas) {
      elemento.addEventListener("pointerenter", alEntrar);
      elemento.addEventListener("pointerleave", soltar);
      elemento.addEventListener("click", alHacerClic);
    }
    window.addEventListener("blur", soltar);
    window.addEventListener("scroll", alDesplazar, { passive: true });
    documento.addEventListener("pointerleave", soltar);
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      dejar();
      for (const elemento of zonas) {
        elemento.removeEventListener("pointerenter", alEntrar);
        elemento.removeEventListener("pointerleave", soltar);
        elemento.removeEventListener("click", alHacerClic);
      }
      window.removeEventListener("blur", soltar);
      window.removeEventListener("scroll", alDesplazar);
      documento.removeEventListener("pointerleave", soltar);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      cancelar?.();
      delete documento.dataset.cursorFlecha;
      delete contenedor.dataset.borde;
    };
  }, [raiz, reducido]);

  return (
    <>
      {(["anterior", "siguiente"] as const).map((lado) => (
        <div
          key={lado}
          className={`zona-lateral zona-lateral-${lado}`}
          data-zona={lado}
          aria-hidden="true"
        />
      ))}
      <div className="explorador-saltos">
        {([-1, 1] as const).map((delta) => (
          <button
            key={delta}
            type="button"
            className="explorador-salto"
            aria-label={delta < 0 ? "Proyecto anterior" : "Proyecto siguiente"}
            onClick={() => {
              alCambiar(delta);
            }}
          >
            <Icono nombre="flechaDerecha" tamano={20} clase={delta < 0 ? "explorador-salto-atras" : ""} />
            {delta < 0 ? "Anterior" : "Siguiente"}
          </button>
        ))}
      </div>
      {createPortal(
        <div ref={flecha} className="cursor-flecha" aria-hidden="true">
          <span ref={icono} className="cursor-flecha-icono">
            <Icono nombre="flechaDerecha" tamano={30} />
          </span>
        </div>,
        document.body,
      )}
    </>
  );
}
