import { useEffect, useEffectEvent } from "react";
import type { RefObject } from "react";

export function useAlEntrar(referencia: RefObject<HTMLElement | null>, alEntrar: () => void, umbral = 0.4) {
  const ejecutar = useEffectEvent(alEntrar);

  useEffect(() => {
    const elemento = referencia.current;
    if (elemento === null) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((entrada) => entrada.isIntersecting)) return;
        observador.disconnect();
        ejecutar();
      },
      { threshold: umbral },
    );
    observador.observe(elemento);
    return () => {
      observador.disconnect();
    };
  }, [referencia, umbral]);
}
