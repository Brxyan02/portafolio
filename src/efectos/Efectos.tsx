import { Suspense, lazy, useEffect, useState } from "react";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const EfectosPuntero = lazy(() => import("./EfectosPuntero.tsx"));

function esperarMomentoLibre(accion: () => void): () => void {
  const conIdle: Partial<Pick<Window, "requestIdleCallback" | "cancelIdleCallback">> = window;
  const pedir = conIdle.requestIdleCallback;
  if (pedir !== undefined) {
    const id = pedir.call(window, accion, { timeout: 1800 });
    return () => {
      conIdle.cancelIdleCallback?.call(window, id);
    };
  }
  const temporizador = window.setTimeout(accion, 600);
  return () => {
    window.clearTimeout(temporizador);
  };
}

export function Efectos() {
  const reducido = useMovimientoReducido();
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (reducido) return;
    return esperarMomentoLibre(() => {
      setListo(true);
    });
  }, [reducido]);

  if (reducido || !listo) return null;
  const punteroFino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <Suspense fallback={null}>
      {punteroFino ? <EfectosPuntero /> : null}
    </Suspense>
  );
}
