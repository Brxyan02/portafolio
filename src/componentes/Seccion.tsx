import type { ReactNode } from "react";

interface Propiedades {
  id: string;
  titulo: string;
  children: ReactNode;
}

export function Seccion({ id, titulo, children }: Propiedades) {
  return (
    <section id={id} className="seccion" aria-labelledby={`${id}-titulo`}>
      <div className="contenedor">
        <h2 id={`${id}-titulo`} className="titulo-seccion revelar">
          {titulo}
        </h2>
        {children}
      </div>
    </section>
  );
}
