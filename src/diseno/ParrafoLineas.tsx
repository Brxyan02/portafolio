import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { suscribirDesplazamiento } from "./desplazamiento.ts";
import { opacidadDeRevelado } from "./revelado.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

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
