import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { suscribirDesplazamiento } from "./desplazamiento.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

export function opacidadDeRevelado(arriba: number, alto: number, altoVentana: number): number {
  const entrada = altoVentana * 0.92;
  const salida = altoVentana * 0.55;
  if (arriba >= entrada) return 0.18;
  if (arriba <= salida - alto * 0.2) return 1;
  return 0.18 + 0.82 * ((entrada - arriba) / (entrada - (salida - alto * 0.2)));
}

export function ParrafoLineas({ children }: { children: ReactNode }) {
  const parrafo = useRef<HTMLParagraphElement>(null);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    const elemento = parrafo.current;
    if (reducido || elemento === null) return;
    return suscribirDesplazamiento(() => {
      const caja = elemento.getBoundingClientRect();
      elemento.style.opacity = opacidadDeRevelado(caja.top, caja.height, window.innerHeight).toFixed(2);
    });
  }, [reducido]);

  return (
    <p ref={parrafo} className="parrafo-lineas">
      {children}
    </p>
  );
}
