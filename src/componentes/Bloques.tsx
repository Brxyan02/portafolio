import type { ReactNode } from "react";

interface Propiedades {
  bloques: readonly ReactNode[];
  animar: boolean;
}

export function Bloques({ bloques, animar }: Propiedades) {
  const paso = Math.min(80, 900 / Math.max(bloques.length, 1));
  return (
    <>
      {bloques.map((bloque, posicion) => (
        <div key={posicion} className={animar ? "bloque bloque-animado" : "bloque"} style={animar ? { animationDelay: `${String(Math.round(posicion * paso))}ms` } : undefined}>
          {bloque}
        </div>
      ))}
    </>
  );
}
