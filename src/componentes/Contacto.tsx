import { contacto, enlacesPersonales } from "../datos/contenido.ts";
import { EnlaceCv } from "./EnlaceCv.tsx";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Seccion } from "./Seccion.tsx";

export function Contacto() {
  return (
    <Seccion id="contacto" titulo="Contacto" terminal="> contacto">
      <div className="bloque-contacto revelar">
        <p className="texto-largo">{contacto.texto}</p>
        <ul className="acciones">
          {enlacesPersonales.map((enlace, indice) => (
            <li key={enlace.etiqueta}>
              <EnlaceExterno url={enlace.url} marca={enlace.etiqueta} clase={indice === 0 ? "boton boton-principal" : "boton"}>
                {enlace.etiqueta}
              </EnlaceExterno>
            </li>
          ))}
          <EnlaceCv />
        </ul>
      </div>
    </Seccion>
  );
}
