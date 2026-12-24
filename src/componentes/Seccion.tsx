import type { ReactNode } from "react";
import { numeroDeSeccion } from "../diseno/secciones.ts";
import { TextoPalabras } from "../diseno/TextoPalabras.tsx";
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
        <header className="seccion-cabecera">
          <p className="seccion-numero" aria-hidden="true">
            {numeroDeSeccion(id)}
          </p>
          <div className="seccion-titulos">
            <p className="seccion-ruta titulo-seccion" aria-hidden="true">
              <span className="prefijo-terminal">{prefijo}</span>
              <TextoDecodificado texto={nombre} />
            </p>
            <h2 id={`${id}-titulo`} className="seccion-titulo">
              <TextoPalabras texto={titulo} />
            </h2>
          </div>
        </header>
        {children}
      </div>
    </section>
  );
}
