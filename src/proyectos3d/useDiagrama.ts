import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { pasoSiguiente } from "./diagramas.ts";

export interface Medidas {
  ancho: number;
  alto: number;
}

export function useMedidas(referencia: RefObject<HTMLElement | null>): Medidas {
  const [medidas, setMedidas] = useState<Medidas>({ ancho: 0, alto: 0 });
  useEffect(() => {
    const elemento = referencia.current;
    if (elemento === null) return;
    const observador = new ResizeObserver(() => {
      const ancho = Math.round(elemento.clientWidth);
      const alto = Math.round(elemento.clientHeight);
      setMedidas((previas) => (previas.ancho === ancho && previas.alto === alto ? previas : { ancho, alto }));
    });
    observador.observe(elemento);
    return () => {
      observador.disconnect();
    };
  }, [referencia]);
  return medidas;
}

export function useVisible(referencia: RefObject<HTMLElement | null>): boolean {
  const [enPantalla, setEnPantalla] = useState(true);
  const [pestanaVisible, setPestanaVisible] = useState(() => document.visibilityState === "visible");
  useEffect(() => {
    const elemento = referencia.current;
    if (elemento === null) return;
    const observador = new IntersectionObserver((registros) => {
      setEnPantalla(registros.some((registro) => registro.isIntersecting));
    });
    observador.observe(elemento);
    const alCambiar = () => {
      setPestanaVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", alCambiar);
    return () => {
      observador.disconnect();
      document.removeEventListener("visibilitychange", alCambiar);
    };
  }, [referencia]);
  return enPantalla && pestanaVisible;
}

export function usePaso(total: number, intervalo: number, corriendo: boolean): number {
  const [paso, setPaso] = useState(0);
  useEffect(() => {
    if (!corriendo) return;
    const temporizador = window.setInterval(() => {
      setPaso((actual) => pasoSiguiente(actual, total));
    }, intervalo);
    return () => {
      window.clearInterval(temporizador);
    };
  }, [corriendo, intervalo, total]);
  return paso;
}
