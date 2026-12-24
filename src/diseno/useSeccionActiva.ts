import { useEffect, useState } from "react";
import { suscribirDesplazamiento } from "./desplazamiento.ts";
import { seccionActivaPorCentro } from "./secciones.ts";

export function useSeccionActiva(ids: readonly string[]): string | null {
  const [activa, setActiva] = useState<string | null>(null);

  useEffect(() => {
    return suscribirDesplazamiento(() => {
      const cajas = ids.flatMap((id) => {
        const elemento = document.getElementById(id);
        if (elemento === null) return [];
        const caja = elemento.getBoundingClientRect();
        return [{ id, arriba: caja.top, abajo: caja.bottom }];
      });
      setActiva(seccionActivaPorCentro(cajas, window.innerHeight * 0.45));
    });
  }, [ids]);

  return activa;
}
