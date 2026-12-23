import { sobreMi } from "../datos/contenido.ts";
import { Seccion } from "./Seccion.tsx";

export function SobreMi() {
  return (
    <Seccion id="sobre-mi" icono="usuario" titulo="Sobre mí">
      <div className="texto-largo revelar">
        {sobreMi.map((parrafo) => (
          <p key={parrafo}>{parrafo}</p>
        ))}
      </div>
    </Seccion>
  );
}
