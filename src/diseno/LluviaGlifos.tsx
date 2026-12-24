import type { CSSProperties } from "react";
import { columnasDeLluvia, semillaDeTexto } from "./glifos.ts";

export default function LluviaGlifos({ semilla }: { semilla: string }) {
  const columnas = columnasDeLluvia(semillaDeTexto(semilla), 8);
  return (
    <div className="cab-lluvia" aria-hidden="true">
      {columnas.map((columna) => (
        <span key={columna.x} className="cab-lluvia-columna" style={{ "--x": `${String(columna.x)}%`, "--dur": `${String(columna.duracion)}s`, "--retraso": `${String(columna.retraso)}s` } as CSSProperties}>
          {columna.texto}
        </span>
      ))}
    </div>
  );
}
