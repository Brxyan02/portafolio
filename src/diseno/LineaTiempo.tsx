import { useEffect, useRef } from "react";
import { sobreMi } from "../datos/contenido.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { progresoDeLinea, suscribirDesplazamiento } from "./desplazamiento.ts";

export function LineaTiempo() {
  const lista = useRef<HTMLOListElement>(null);
  const trazo = useRef<HTMLSpanElement>(null);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    const elemento = lista.current;
    if (elemento === null) return;
    if (reducido) {
      for (const etapa of elemento.querySelectorAll<HTMLElement>("[data-hito]")) etapa.dataset.encendida = "true";
      if (trazo.current !== null) trazo.current.style.transform = "scaleY(1)";
      return;
    }
    return suscribirDesplazamiento(() => {
      const caja = elemento.getBoundingClientRect();
      const progreso = progresoDeLinea(caja.height, caja.top, window.innerHeight, 0.85);
      if (trazo.current !== null) trazo.current.style.transform = `scaleY(${progreso.toFixed(3)})`;
      for (const etapa of elemento.querySelectorAll<HTMLElement>("[data-hito]")) {
        const arriba = etapa.getBoundingClientRect().top;
        etapa.dataset.encendida = String(arriba < window.innerHeight * 0.85);
      }
    });
  }, [reducido]);

  return (
    <ol ref={lista} className="hitos">
      <span ref={trazo} className="hitos-trazo" aria-hidden="true" />
      {sobreMi.trayectoria.map((etapa) => (
        <li key={etapa.titulo} className="hito" data-hito data-encendida="false">
          <span className="hito-nodo" aria-hidden="true" />
          <h4 className="hito-titulo">
            {etapa.titulo}
            {etapa.periodo === undefined ? null : <span className="hito-periodo">{etapa.periodo}</span>}
          </h4>
          <p>{etapa.texto}</p>
        </li>
      ))}
    </ol>
  );
}
