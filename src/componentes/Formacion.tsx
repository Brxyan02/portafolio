import { certificaciones, estudios } from "../datos/contenido.ts";
import { Icono } from "./Icono.tsx";
import { Seccion } from "./Seccion.tsx";

export function Formacion() {
  return (
    <Seccion id="formacion" titulo="Formación y certificaciones" terminal="~/formacion">
      <div className="rejilla">
        {estudios.map((estudio) => (
          <article key={estudio.titulo} className="panel revelar">
            <h3 className="subtitulo">
              <Icono nombre="birrete" clase="icono-tarjeta" />
              {estudio.titulo}
            </h3>
            <p className="meta">
              {estudio.institucion} · {estudio.periodo}
            </p>
            <p>{estudio.detalle}</p>
          </article>
        ))}
      </div>
      <h3 className="subtitulo subtitulo-aparte">Certificaciones</h3>
      <div className="rejilla">
        {certificaciones.map((grupo) => (
          <article key={grupo.nombre} className="panel revelar">
            <h4 className="subtitulo">
              <Icono nombre="certificado" clase="icono-tarjeta" />
              {grupo.nombre}
            </h4>
            <ul className="lista-logros">
              {grupo.elementos.map((elemento) => (
                <li key={elemento}>{elemento}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
