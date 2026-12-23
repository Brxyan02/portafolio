import { AnimatePresence, LazyMotion, domAnimation } from "motion/react";
import { useEffect, useState } from "react";
import { Contacto } from "./componentes/Contacto.tsx";
import { Encabezado } from "./componentes/Encabezado.tsx";
import { Experiencia } from "./componentes/Experiencia.tsx";
import { Formacion } from "./componentes/Formacion.tsx";
import { IaAgentica } from "./componentes/IaAgentica.tsx";
import { PantallaEntrada } from "./componentes/PantallaEntrada.tsx";
import type { Entrada } from "./componentes/PantallaEntrada.tsx";
import { Portada } from "./componentes/Portada.tsx";
import { Proyectos } from "./componentes/Proyectos.tsx";
import { SobreMi } from "./componentes/SobreMi.tsx";
import { Tecnologias } from "./componentes/Tecnologias.tsx";
import { useMovimientoReducido } from "./utilidades/useMovimientoReducido.ts";

export function App() {
  const movimientoReducido = useMovimientoReducido();
  const [entrada, setEntrada] = useState<Entrada>("pendiente");
  const bloqueado = !movimientoReducido && entrada === "pendiente";

  useEffect(() => {
    document.documentElement.style.overflow = bloqueado ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [bloqueado]);

  return (
    <LazyMotion features={domAnimation}>
      <div inert={bloqueado}>
        <Encabezado />
        <main id="contenido">
          <Portada entrada={entrada} />
          <SobreMi />
          <Tecnologias />
          <IaAgentica />
          <Proyectos />
          <Experiencia />
          <Formacion />
          <Contacto />
        </main>
        <footer className="pie">
          <div className="contenedor">
            <p>Brayan Carlos · Arequipa, Perú</p>
          </div>
        </footer>
      </div>
      <AnimatePresence>{bloqueado ? <PantallaEntrada key="entrada" alEntrar={() => {
          setEntrada("dentro");
        }} /> : null}</AnimatePresence>
    </LazyMotion>
  );
}
