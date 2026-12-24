import { useEffect } from "react";
import type { RefObject } from "react";
import { acercar, programar, puntero, suscribirPuntero } from "../efectos/cuadroCompartido.ts";
import { estaDentro, inclinacionDePuntero } from "./escena3d.ts";

export function useInclinacion(escena: RefObject<HTMLElement | null>, grupo: RefObject<HTMLElement | null>, maximo: number, habilitado: boolean) {
  useEffect(() => {
    const zona = escena.current;
    const objetoNulo = grupo.current;
    if (!habilitado || zona === null || objetoNulo === null) return;
    const objeto: HTMLElement = objetoNulo;
    let rotX = 0;
    let rotY = 0;
    let objetivoX = 0;
    let objetivoY = 0;
    let cancelar: (() => void) | null = null;

    function tarea(): boolean {
      rotX = acercar(rotX, objetivoX, 0.12);
      rotY = acercar(rotY, objetivoY, 0.12);
      objeto.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      const sigue = rotX !== objetivoX || rotY !== objetivoY;
      if (!sigue) cancelar = null;
      return sigue;
    }

    function alMover(evento: PointerEvent) {
      if (evento.pointerType !== "mouse" || zona === null) return;
      const caja = zona.getBoundingClientRect();
      if (estaDentro(puntero.x, puntero.y, caja)) {
        const inclinacion = inclinacionDePuntero(puntero.x, puntero.y, caja, maximo);
        objetivoX = inclinacion.rotX;
        objetivoY = inclinacion.rotY;
      } else {
        objetivoX = 0;
        objetivoY = 0;
      }
      cancelar ??= programar(tarea);
    }

    const dejar = suscribirPuntero(alMover);
    return () => {
      dejar();
      cancelar?.();
      objeto.style.transform = "";
    };
  }, [escena, grupo, maximo, habilitado]);
}
