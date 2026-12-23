import type { ReactNode } from "react";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";

interface Propiedades {
  id: string;
  titulo: string;
  icono: NombreIcono;
  children: ReactNode;
}

export function Seccion({ id, titulo, icono, children }: Propiedades) {
  return (
    <section id={id} tabIndex={-1} className="seccion" aria-labelledby={`${id}-titulo`}>
      <div className="contenedor">
        <h2 id={`${id}-titulo`} className="titulo-seccion revelar">
          <Icono nombre={icono} tamano={28} clase="icono-titulo" />
          {titulo}
        </h2>
        {children}
      </div>
    </section>
  );
}
