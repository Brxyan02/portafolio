import type { ReactNode } from "react";
import { CabeceraSeccion } from "./CabeceraSeccion.tsx";

interface Propiedades {
  id: string;
  titulo: string;
  conCabecera?: boolean;
  children: ReactNode;
}

export function Seccion({ id, titulo, conCabecera = true, children }: Propiedades) {
  return (
    <section id={id} tabIndex={-1} className="seccion" aria-labelledby={`${id}-titulo`}>
      <div className="contenedor">
        {conCabecera ? <CabeceraSeccion id={id} titulo={titulo} /> : null}
        {children}
      </div>
    </section>
  );
}
