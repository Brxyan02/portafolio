import { sobreMi } from "../datos/contenido.ts";
import { Fichas } from "./secciones.tsx";
import { Texto } from "./Texto.tsx";
import { Seccion } from "./Seccion.tsx";

export function SobreMi() {
  return (
    <Seccion id="sobre-mi" titulo="Sobre mí" terminal="~/sobre-mi">
      <div className="sobre-mi">
        <article className="panel revelar">
          <h3 className="subtitulo">Por qué me gusta el desarrollo</h3>
          {sobreMi.porQue.map((parrafo) => (
            <p key={parrafo}>
              <Texto valor={parrafo} />
            </p>
          ))}
        </article>
        <article className="panel revelar">
          <h3 className="subtitulo">Cómo llegué hasta aquí</h3>
          <ol className="trayectoria">
            {sobreMi.trayectoria.map((etapa) => (
              <li key={etapa.titulo} className="etapa revelar">
                <span className="etapa-punto" aria-hidden="true" />
                <h4 className="etapa-titulo">
                  {etapa.titulo}
                  {etapa.periodo === undefined ? null : <span className="etapa-periodo">{etapa.periodo}</span>}
                </h4>
                <p>{etapa.texto}</p>
              </li>
            ))}
          </ol>
        </article>
        <article className="panel revelar">
          <h3 className="subtitulo">Qué hago hoy y cómo trabajo</h3>
          {sobreMi.hoy.map((parrafo) => (
            <p key={parrafo}>
              <Texto valor={parrafo} />
            </p>
          ))}
          <Fichas elementos={sobreMi.enfoque} />
          <h4 className="etiqueta-bloque">Idiomas</h4>
          <ul className="idiomas">
            {sobreMi.idiomas.map((idioma) => (
              <li key={idioma.nombre}>
                <strong>{idioma.nombre}</strong> {idioma.nivel}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </Seccion>
  );
}
