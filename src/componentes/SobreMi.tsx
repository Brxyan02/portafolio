import { sobreMi } from "../datos/contenido.ts";
import { LineaTiempo } from "../diseno/LineaTiempo.tsx";
import { ParrafoLineas } from "../diseno/ParrafoLineas.tsx";
import { Fichas } from "./secciones.tsx";
import { Texto } from "./Texto.tsx";
import { Seccion } from "./Seccion.tsx";

export function SobreMi() {
  const [principal, ...restoPorQue] = sobreMi.porQue;
  return (
    <Seccion id="sobre-mi" titulo="Sobre mí" terminal="~/sobre-mi">
      <div className="sobre-mi">
        {principal === undefined ? null : (
          <ParrafoLineas>
            <Texto valor={principal} />
          </ParrafoLineas>
        )}
        <h3 className="subtitulo-suave">Cómo llegué hasta aquí</h3>
        <LineaTiempo />
        <details className="leer-mas">
          <summary className="otras-resumen">
            <span>Leer más sobre mí</span>
          </summary>
          <div className="leer-mas-cuerpo">
            {restoPorQue.map((parrafo) => (
              <p key={parrafo}>
                <Texto valor={parrafo} />
              </p>
            ))}
            {sobreMi.hoy.map((parrafo) => (
              <p key={parrafo}>
                <Texto valor={parrafo} />
              </p>
            ))}
            <Fichas elementos={sobreMi.enfoque} />
            <ul className="idiomas">
              {sobreMi.idiomas.map((idioma) => (
                <li key={idioma.nombre}>
                  <strong>{idioma.nombre}</strong> {idioma.nivel}
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </Seccion>
  );
}
