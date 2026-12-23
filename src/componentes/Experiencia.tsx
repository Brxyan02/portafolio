import { experiencias, hackatones } from "../datos/contenido.ts";
import { Icono } from "./Icono.tsx";
import { Seccion } from "./Seccion.tsx";

export function Experiencia() {
  return (
    <>
      <Seccion id="experiencia" icono="maletin" titulo="Experiencia">
        <ol className="linea-tiempo">
          {experiencias.map((experiencia) => (
            <li key={experiencia.puesto} className="panel revelar">
              <h3 className="subtitulo">
                <Icono nombre="maletin" clase="icono-tarjeta" />
                {experiencia.puesto}
              </h3>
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
      <Seccion id="hackatones" icono="trofeo" titulo="Hackatones">
        <div className="rejilla">
          {hackatones.map((hackaton) => (
            <article key={hackaton.nombre} className="panel revelar">
              <h3 className="subtitulo">
                <Icono nombre="trofeo" clase="icono-tarjeta" />
                {hackaton.nombre}
              </h3>
              <p>{hackaton.descripcion}</p>
            </article>
          ))}
        </div>
      </Seccion>
    </>
  );
}
