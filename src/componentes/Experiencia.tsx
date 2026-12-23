import { experiencias, habilidadBlanda, otrasExperiencias } from "../datos/contenido.ts";
import { Icono } from "./Icono.tsx";
import { Fichas } from "./secciones.tsx";
import { Seccion } from "./Seccion.tsx";

export function Experiencia() {
  return (
    <Seccion id="experiencia" titulo="Experiencia" terminal="$ experiencia">
      <ol className="linea-tiempo">
        {experiencias.map((experiencia) => (
          <li key={experiencia.lugar} className="panel revelar">
            <h3 className="subtitulo">
              <Icono nombre="maletin" clase="icono-tarjeta" />
              {experiencia.puesto}
            </h3>
            <p className="meta">
              {experiencia.lugar} · {experiencia.periodo} · {experiencia.ubicacion}
            </p>
            <ul className="lista-logros">
              {experiencia.logros.map((logro) => (
                <li key={logro}>{logro}</li>
              ))}
            </ul>
            <Fichas elementos={experiencia.tecnologias} />
          </li>
        ))}
      </ol>
      <details className="otras revelar">
        <summary className="otras-resumen">
          <span>Otras experiencias</span>
          <span className="otras-cuenta">{otrasExperiencias.length}</span>
          <Icono nombre="flechaDerecha" tamano={18} clase="otras-flecha" />
        </summary>
        <ul className="otras-lista">
          {otrasExperiencias.map((otra) => (
            <li key={otra.lugar}>
              <p className="otra-titulo">{otra.puesto}</p>
              <p className="meta">
                {otra.lugar} · {otra.periodo}
              </p>
              <p>{otra.detalle}</p>
            </li>
          ))}
        </ul>
      </details>
      <aside className="habilidad-blanda revelar" aria-labelledby="habilidad-blanda-titulo">
        <h3 id="habilidad-blanda-titulo" className="subtitulo">
          <Icono nombre="chispa" clase="icono-tarjeta" />
          {habilidadBlanda.titulo}
        </h3>
        <p>{habilidadBlanda.texto}</p>
      </aside>
    </Seccion>
  );
}
