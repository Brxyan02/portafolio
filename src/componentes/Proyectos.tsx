import { proyectos } from "../datos/contenido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Seccion } from "./Seccion.tsx";

export function Proyectos() {
  return (
    <Seccion id="proyectos" titulo="Proyectos">
      <div className="rejilla rejilla-ancha">
        {proyectos.map((proyecto) => (
          <article key={proyecto.nombre} className="panel panel-proyecto revelar">
            <h3 className="subtitulo">{proyecto.nombre}</h3>
            <p>{proyecto.descripcion}</p>
            <ul className="fichas">
              {proyecto.tecnologias.map((tecnologia) => (
                <li key={tecnologia} className="ficha">
                  {tecnologia}
                </li>
              ))}
            </ul>
            <ul className="enlaces">
              {proyecto.enlaces.map((enlace) => (
                <li key={enlace.url}>
                  <EnlaceExterno url={enlace.url} clase="enlace-subrayado">
                    {enlace.etiqueta}
                  </EnlaceExterno>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
