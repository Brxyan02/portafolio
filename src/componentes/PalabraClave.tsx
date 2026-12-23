import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { DURACION_RAFAGA_MS, admiteEfecto, hayCupo, pausaEntreRafagas, retrasoDe } from "../utilidades/rafagasIntermitentes.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const animadas = new Set<HTMLElement>();

export function PalabraClave({ children }: { children: string }) {
  const contenedor = useRef<HTMLSpanElement>(null);
  const reducido = useMovimientoReducido();
  const corta = admiteEfecto(children);

  useEffect(() => {
    const elemento = contenedor.current;
    if (!corta || reducido || elemento === null) return;
    let temporizador = 0;
    let fin = 0;
    let visible = false;

    function programar() {
      window.clearTimeout(temporizador);
      if (!visible || document.hidden) return;
      temporizador = window.setTimeout(() => {
        if (elemento === null || !visible || document.hidden) return;
        elemento.dataset.error = "true";
        fin = window.setTimeout(() => {
          delete elemento.dataset.error;
          programar();
        }, DURACION_RAFAGA_MS);
      }, pausaEntreRafagas(Math.random()));
    }

    function detener() {
      window.clearTimeout(temporizador);
      window.clearTimeout(fin);
      delete elemento?.dataset.error;
      delete elemento?.dataset.activa;
      if (elemento !== null) animadas.delete(elemento);
    }

    function arrancar() {
      if (elemento === null || !hayCupo(animadas.size)) return;
      animadas.add(elemento);
      elemento.dataset.activa = "true";
      programar();
    }

    const observador = new IntersectionObserver((registros) => {
      visible = registros.some((registro) => registro.isIntersecting);
      if (visible && !document.hidden) arrancar();
      else detener();
    });
    observador.observe(elemento);

    function alCambiarVisibilidad() {
      if (document.hidden) detener();
      else if (visible) arrancar();
    }

    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      detener();
      observador.disconnect();
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    };
  }, [corta, reducido]);

  if (!corta) {
    return (
      <span className="marca-clave marca-clave-larga">
        <span className="marca-clave-real">{children}</span>
      </span>
    );
  }

  return (
    <span ref={contenedor} className="marca-clave" style={{ "--retraso": `${String(-retrasoDe(children))}s` } as CSSProperties}>
      <span className="marca-clave-real">{children}</span>
      <span className="marca-clave-lineas" aria-hidden="true">
        <span className="marca-clave-pista" />
        <span className="marca-clave-barrido" />
      </span>
    </span>
  );
}
