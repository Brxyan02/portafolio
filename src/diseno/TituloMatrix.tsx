import { Fragment, useEffect, useRef, useState } from "react";
import { useAlEntrar } from "../utilidades/useAlEntrar.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";

interface Propiedades {
  texto: string;
}

export function TituloMatrix({ texto }: Propiedades) {
  const raiz = useRef<HTMLSpanElement>(null);
  const reducido = useMovimientoReducido();
  const [visto, setVisto] = useState(false);
  useAlEntrar(raiz, () => {
    setVisto(true);
  }, 0.6);
  const palabras = texto.split(" ");
  const total = texto.replaceAll(" ", "").length;
  let contador = 0;

  useEffect(() => {
    const contenedor = raiz.current;
    if (!visto || reducido || contenedor === null) return;
    let soltar: (() => void) | null = null;
    let cancelado = false;
    import("./animarTitulo.ts").then(
      (modulo) => {
        if (cancelado) return;
        const detenerRevelado = modulo.revelarTitulo(contenedor, total);
        const detenerCorrupcion = modulo.corromperPeriodicamente(contenedor, texto);
        soltar = () => {
          detenerRevelado();
          detenerCorrupcion();
        };
      },
      () => {
        contenedor.dataset.listo = "true";
      },
    );
    return () => {
      cancelado = true;
      soltar?.();
    };
  }, [visto, reducido, total, texto]);

  return (
    <span ref={raiz} className="matrix" data-matrix={reducido ? "final" : visto ? "activo" : "pendiente"} aria-hidden="true">
      {palabras.map((palabra, indicePalabra) => (
        <Fragment key={`${palabra}-${String(indicePalabra)}`}>
          <span className="matrix-palabra">
            {Array.from(palabra).map((letra) => {
              contador += 1;
              return (
                <span key={contador} className="mx">
                  {letra}
                </span>
              );
            })}
          </span>
          {indicePalabra < palabras.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}
