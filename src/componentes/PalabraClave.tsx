import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { admiteEfecto, desfaseDeLetra, duracionDeCiclo, faseDeCiclo, hayCupo, letrasQueFallan } from "../utilidades/rafagasIntermitentes.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const animadas = new Set<HTMLElement>();

function Letras({ texto }: { texto: string }) {
  const fallan = letrasQueFallan(texto);
  const ciclo = duracionDeCiclo(texto);
  const fase = faseDeCiclo(texto);
  return (
    <span className="clave-letras" aria-hidden="true">
      {Array.from(texto).map((letra, indice) => {
        const posicion = fallan.indexOf(indice);
        const estilo =
          posicion < 0
            ? undefined
            : ({ "--duracion": `${String(ciclo)}s`, "--retraso": `${String(-(fase + desfaseDeLetra(posicion, fallan.length, ciclo)))}s` } as CSSProperties);
        return (
          <span key={indice} className="clave-letra" data-falla={posicion < 0 ? undefined : "true"} style={estilo}>
            {letra}
          </span>
        );
      })}
    </span>
  );
}

export function PalabraClave({ children }: { children: string }) {
  const contenedor = useRef<HTMLSpanElement>(null);
  const reducido = useMovimientoReducido();
  const corta = admiteEfecto(children);

  useEffect(() => {
    const elemento = contenedor.current;
    if (!corta || reducido || elemento === null) return;
    let visible = false;

    function detener() {
      delete elemento?.dataset.activa;
      if (elemento !== null) animadas.delete(elemento);
    }

    function arrancar() {
      if (elemento === null || !hayCupo(animadas.size)) return;
      animadas.add(elemento);
      elemento.dataset.activa = "true";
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
    <span ref={contenedor} className="marca-clave">
      <span className="solo-lectores">{children}</span>
      <Letras texto={children} />
    </span>
  );
}
