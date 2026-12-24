import { Fragment, useRef, useState } from "react";
import type { CSSProperties, ElementType } from "react";
import { useAlEntrar } from "../utilidades/useAlEntrar.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

interface Propiedades {
  texto: string;
  como?: ElementType;
  clase?: string;
  umbral?: number;
}

export function TextoPalabras({ texto, como: Etiqueta = "span", clase, umbral = 0.4 }: Propiedades) {
  const contenedor = useRef<HTMLElement>(null);
  const reducido = useMovimientoReducido();
  const [visto, setVisto] = useState(false);
  useAlEntrar(contenedor, () => {
    setVisto(true);
  }, umbral);
  const palabras = texto.split(" ");

  return (
    <Etiqueta ref={contenedor} className={clase === undefined ? "palabras" : `palabras ${clase}`} data-visto={reducido || visto}>
      <span className="palabras-lectura">{texto}</span>
      <span aria-hidden="true">
        {palabras.map((palabra, indice) => (
          <Fragment key={`${palabra}-${String(indice)}`}>
            <span className="palabra" style={{ "--i": indice } as CSSProperties}>
              {palabra}
            </span>
            {indice < palabras.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    </Etiqueta>
  );
}
