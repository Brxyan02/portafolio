import { useEffect } from "react";
import { useMovimientoReducido } from "./useMovimientoReducido.ts";

const consultaPuntero = "(hover: hover) and (pointer: fine)";
const selectorTarjeta = ".panel, .consola-compacta, .panel-terminal, .entrada-contenido";

export function useLuzDePuntero() {
  const movimientoReducido = useMovimientoReducido();

  useEffect(() => {
    if (movimientoReducido || !window.matchMedia(consultaPuntero).matches) return;
    let cuadro = 0;
    let evento: PointerEvent | null = null;

    function aplicar() {
      cuadro = 0;
      const objetivo = evento?.target;
      if (evento === null || !(objetivo instanceof Element)) return;
      const tarjeta = objetivo.closest<HTMLElement>(selectorTarjeta);
      if (tarjeta === null) return;
      const caja = tarjeta.getBoundingClientRect();
      tarjeta.style.setProperty("--px", `${(evento.clientX - caja.left).toFixed(0)}px`);
      tarjeta.style.setProperty("--py", `${(evento.clientY - caja.top).toFixed(0)}px`);
    }

    function alMover(nuevo: PointerEvent) {
      evento = nuevo;
      if (cuadro === 0) cuadro = requestAnimationFrame(aplicar);
    }

    document.addEventListener("pointermove", alMover, { passive: true });
    return () => {
      document.removeEventListener("pointermove", alMover);
      cancelAnimationFrame(cuadro);
    };
  }, [movimientoReducido]);
}
