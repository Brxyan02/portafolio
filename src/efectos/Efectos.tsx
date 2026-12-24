import { Suspense, lazy, useEffect, useState } from "react";
import { puedeFondoReactivo } from "./capacidades.ts";
import { varianteActual } from "../diseno/variante.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const FondoPuntos = lazy(() => import("./FondoPuntos.tsx"));
const CampoEstrellas = lazy(() => import("./CampoEstrellas.tsx"));
const EfectosPuntero = lazy(() => import("./EfectosPuntero.tsx"));

interface ConexionConAhorro {
  saveData?: boolean;
}

interface NavegadorConMemoria {
  deviceMemory?: number;
  connection?: ConexionConAhorro;
}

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
  const variante = varianteActual();
  const navegador = navigator as Navigator & NavegadorConMemoria;
  const puedeFondo = puedeFondoReactivo({
    movimientoReducido: reducido,
    ahorroDatos: navegador.connection?.saveData === true,
    nucleos: navegador.hardwareConcurrency,
    memoria: navegador.deviceMemory,
    tactil: window.matchMedia("(pointer: coarse)").matches,
  });
  const punteroFino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <Suspense fallback={null}>
      {variante === "a" && puedeFondo ? <FondoPuntos /> : null}
      {variante === "c" && puedeFondo ? <CampoEstrellas /> : null}
      {punteroFino ? <EfectosPuntero /> : null}
    </Suspense>
  );
}
