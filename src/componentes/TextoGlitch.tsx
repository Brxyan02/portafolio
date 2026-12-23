import { useRef } from "react";
import { useAlEntrar } from "../utilidades/useAlEntrar.ts";

export function TextoGlitch({ children }: { children: string }) {
  const contenedor = useRef<HTMLSpanElement>(null);

  useAlEntrar(contenedor, () => {
    if (contenedor.current !== null) contenedor.current.dataset.rafaga = "true";
  });

  return (
    <span
      ref={contenedor}
      className="glitch"
      onAnimationEnd={() => {
        if (contenedor.current !== null) delete contenedor.current.dataset.rafaga;
      }}
    >
      <span>{children}</span>
      <span className="glitch-copia glitch-a" aria-hidden="true">
        {children}
      </span>
      <span className="glitch-copia glitch-b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
