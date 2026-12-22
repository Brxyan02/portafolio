import { experiencias, hackatones } from "../datos/contenido.ts";
import { Seccion } from "./Seccion.tsx";

export function Experiencia() {
  return (
    <>
      <Seccion id="experiencia" titulo="Experiencia">
        <ol className="linea-tiempo">
          {experiencias.map((experiencia) => (
            <li key={experiencia.puesto} className="panel revelar">
              <h3 className="subtitulo">{experiencia.puesto}</h3>
              <p className="meta">
                {experiencia.lugar} · {experiencia.periodo}
              </p>
              <ul className="lista-logros">
                {experiencia.logros.map((logro) => (
                  <li key={logro}>{logro}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Seccion>
      <Seccion id="hackatones" titulo="Hackatones">
        <div className="rejilla">
          {hackatones.map((hackaton) => (
            <article key={hackaton.nombre} className="panel revelar">
              <h3 className="subtitulo">{hackaton.nombre}</h3>
              <p>{hackaton.descripcion}</p>
            </article>
          ))}
        </div>
      </Seccion>
    </>
  );
}
