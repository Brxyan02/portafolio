import { useEffect, useRef } from "react";
import { programar } from "../efectos/cuadroCompartido.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

export function velocidadDeMarquesina(base: number, deltaScroll: number, dt: number): number {
  const impulso = dt > 0 ? Math.abs(deltaScroll) / dt : 0;
  return base + Math.min(impulso * 0.35, 900);
}

interface Propiedades {
  texto: string;
  sentido?: 1 | -1;
}

export default function Marquesina({ texto, sentido = 1 }: Propiedades) {
  const contenedor = useRef<HTMLDivElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    const zona = contenedor.current;
    const elemento = pista.current;
    if (reducido || zona === null || elemento === null) return;
    let visible = false;
    let posicion = 0;
    let anterior = 0;
    let scrollAnterior = window.scrollY;
    let cancelar: (() => void) | null = null;

    function tarea(ahora: number): boolean {
      if (!visible || elemento === null) {
        cancelar = null;
        anterior = 0;
        return false;
      }
      const dt = anterior === 0 ? 0.016 : (ahora - anterior) / 1000;
      anterior = ahora;
      const delta = window.scrollY - scrollAnterior;
      scrollAnterior = window.scrollY;
      const ancho = elemento.scrollWidth / 2;
      posicion = (posicion + sentido * velocidadDeMarquesina(60, delta, dt) * dt) % ancho;
      elemento.style.transform = `translate3d(${String(-Math.abs(posicion))}px, 0, 0)`;
      return true;
    }

    const observador = new IntersectionObserver((registros) => {
      visible = registros.some((registro) => registro.isIntersecting);
      if (visible) {
        scrollAnterior = window.scrollY;
        cancelar ??= programar(tarea);
      }
    });
    observador.observe(zona);
    return () => {
      observador.disconnect();
      cancelar?.();
    };
  }, [reducido, sentido]);

  return (
    <div ref={contenedor} className="marquesina" aria-hidden="true">
      <div ref={pista} className="marquesina-pista">
        {[0, 1].map((copia) => (
          <span key={copia} className="marquesina-texto">
            {Array.from({ length: 4 }, () => texto).join("   ·   ")}
            {"   ·   "}
          </span>
        ))}
      </div>
    </div>
  );
}
