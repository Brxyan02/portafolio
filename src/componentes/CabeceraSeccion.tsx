import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { puedeFondoReactivo } from "../efectos/capacidades.ts";
import { TituloMatrix } from "../diseno/TituloMatrix.tsx";
import { useAlEntrar } from "../utilidades/useAlEntrar.ts";
import { useConsulta } from "../utilidades/useConsulta.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

const LluviaGlifos = lazy(() => import("../diseno/LluviaGlifos.tsx"));

interface NavegadorConMemoria extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

function equipoAguanta(reducido: boolean): boolean {
  const navegador = navigator as NavegadorConMemoria;
  return puedeFondoReactivo({
    movimientoReducido: reducido,
    ahorroDatos: navegador.connection?.saveData === true,
    nucleos: navegador.hardwareConcurrency,
    memoria: navegador.deviceMemory,
    tactil: window.matchMedia("(pointer: coarse)").matches,
  });
}

interface Propiedades {
  id: string;
  titulo: string;
}

export function CabeceraSeccion({ id, titulo }: Propiedades) {
  const cabecera = useRef<HTMLElement>(null);
  const reducido = useMovimientoReducido();
  const escritorio = useConsulta("(min-width: 900px) and (hover: hover)");
  const [visto, setVisto] = useState(false);
  const [enPantalla, setEnPantalla] = useState(false);
  useAlEntrar(cabecera, () => {
    setVisto(true);
  }, 0.4);
  useEffect(() => {
    const nodo = cabecera.current;
    if (nodo === null) return;
    const observador = new IntersectionObserver((entradas) => {
      setEnPantalla(entradas.some((entrada) => entrada.isIntersecting));
    });
    observador.observe(nodo);
    return () => {
      observador.disconnect();
    };
  }, []);

  const lluvia = escritorio && enPantalla && !reducido && equipoAguanta(reducido);

  return (
    <header ref={cabecera} className="cab" data-visto={reducido || visto}>
      <p className="cab-chip" aria-hidden="true">
        <span className="cab-punto" />
        SECCIÓN
      </p>
      {lluvia ? (
        <Suspense fallback={null}>
          <LluviaGlifos semilla={id} />
        </Suspense>
      ) : null}
      <div className="cab-marco">
        <h2 id={`${id}-titulo`} className="cab-titulo" aria-label={titulo}>
          <TituloMatrix texto={titulo} />
        </h2>
        <span className="cab-esquina cab-esquina-ai" aria-hidden="true" />
        <span className="cab-esquina cab-esquina-ad" aria-hidden="true" />
        <span className="cab-esquina cab-esquina-bi" aria-hidden="true" />
        <span className="cab-esquina cab-esquina-bd" aria-hidden="true" />
        <span className="cab-linea" aria-hidden="true">
          <span className="cab-destello" />
        </span>
      </div>
    </header>
  );
}
