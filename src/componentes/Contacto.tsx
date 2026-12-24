import { contacto, enlacesPersonales } from "../datos/contenido.ts";
import { EnlaceCv } from "./EnlaceCv.tsx";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Seccion } from "./Seccion.tsx";

export function Contacto() {
  return (
    <Seccion id="contacto" titulo="Contacto" conCabecera={false}>
      <div className="bloque-contacto revelar">
        <h2 id="contacto-titulo" className="contacto-titular" aria-label="Contacto">
          Hablemos.
        </h2>
        <p className="texto-largo">{contacto.texto}</p>
        <ul className="acciones">
          {enlacesPersonales.map((enlace, indice) => (
            <li key={enlace.etiqueta} data-iman data-chispas>
              <EnlaceExterno url={enlace.url} marca={enlace.etiqueta} clase={indice === 0 ? "boton boton-principal brillo-boton" : "boton"}>
                {enlace.etiqueta}
              </EnlaceExterno>
            </li>
          ))}
          <EnlaceCv imantado />
        </ul>
      </div>
    </Seccion>
  );
}
