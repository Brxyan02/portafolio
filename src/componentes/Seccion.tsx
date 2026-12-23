import type { ReactNode } from "react";
import { TextoDecodificado } from "./TextoDecodificado.tsx";

interface Propiedades {
  id: string;
  titulo: string;
  terminal: string;
  children: ReactNode;
}

export function Seccion({ id, titulo, terminal, children }: Propiedades) {
  const partes = /^([^\p{L}\p{N}]*)(.*)$/u.exec(terminal);
  const prefijo = partes?.[1] ?? "";
  const nombre = partes?.[2] ?? terminal;
  return (
    <section id={id} tabIndex={-1} className="seccion" aria-labelledby={`${id}-titulo`}>
      <div className="contenedor">
        <h2 id={`${id}-titulo`} className="titulo-seccion revelar" aria-label={titulo}>
          <span className="prefijo-terminal" aria-hidden="true">
            {prefijo}
          </span>
          <TextoDecodificado texto={nombre} />
        </h2>
        {children}
      </div>
    </section>
  );
}
