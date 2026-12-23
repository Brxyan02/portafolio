import { useEffect, useRef } from "react";
import { admiteEfecto, hayCupo, mezclarTexto, pausaEntreRafagas } from "../utilidades/rafagasIntermitentes.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const DURACION_DECODIFICADO = 700;
const animadas = new Set<HTMLElement>();

export function PalabraClave({ children }: { children: string }) {
  const contenedor = useRef<HTMLSpanElement>(null);
  const decodificada = useRef<HTMLSpanElement>(null);
  const reducido = useMovimientoReducido();
  const corta = admiteEfecto(children);

  useEffect(() => {
    const elemento = contenedor.current;
    const copia = decodificada.current;
    if (!corta || reducido || elemento === null || copia === null) return;
    let temporizador = 0;
    let cuadro = 0;
    let visible = false;

    function programar() {
      window.clearTimeout(temporizador);
      if (!visible || document.hidden) return;
      temporizador = window.setTimeout(decodificar, pausaEntreRafagas(Math.random()));
    }

    function decodificar() {
      if (elemento === null || copia === null || !visible || document.hidden) return;
      elemento.dataset.decodificando = "true";
      const inicio = performance.now();
      const pintar = (ahora: number) => {
        const avance = Math.min((ahora - inicio) / DURACION_DECODIFICADO, 1);
        copia.textContent = mezclarTexto(children, Math.floor(avance * children.length), Math.random);
        if (avance < 1) {
          cuadro = requestAnimationFrame(pintar);
          return;
        }
        delete elemento.dataset.decodificando;
        programar();
      };
      cuadro = requestAnimationFrame(pintar);
    }

    function detener() {
      window.clearTimeout(temporizador);
      cancelAnimationFrame(cuadro);
      if (copia !== null) copia.textContent = children;
      delete elemento?.dataset.decodificando;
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
  }, [corta, reducido, children]);

  if (!corta) {
    return (
      <span className="marca-clave marca-clave-larga">
        <span className="marca-clave-real">{children}</span>
      </span>
    );
  }

  return (
    <span ref={contenedor} className="marca-clave">
      <span className="marca-clave-cuerpo">
        <span className="marca-clave-real">{children}</span>
        <span ref={decodificada} className="marca-clave-decodificada" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}
