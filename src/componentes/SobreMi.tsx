import { useState } from "react";
import { sobreMi } from "../datos/contenido.ts";
import { LineaTiempo } from "../diseno/LineaTiempo.tsx";
import { ParrafoLineas } from "../diseno/ParrafoLineas.tsx";
import { useConsulta } from "../utilidades/useConsulta.ts";
import { CabeceraSeccion } from "./CabeceraSeccion.tsx";
import { Fichas } from "./secciones.tsx";
import { Texto } from "./Texto.tsx";
import { Seccion } from "./Seccion.tsx";
import "./sobremi.css";

export function SobreMi() {
  const [principal, ...restoPorQue] = sobreMi.porQue;
  const dosColumnas = useConsulta("(min-width: 1000px)");
  const [abierto, setAbierto] = useState(dosColumnas);
  const [anteriorDosColumnas, setAnteriorDosColumnas] = useState(dosColumnas);
  if (anteriorDosColumnas !== dosColumnas) {
    setAnteriorDosColumnas(dosColumnas);
    setAbierto(dosColumnas);
  }

  return (
    <Seccion id="sobre-mi" titulo="Sobre mí" conCabecera={false}>
      <div className="sobre-mi">
        <div className="sobre-mi-intro">
          <CabeceraSeccion id="sobre-mi" titulo="Sobre mí" />
          {principal === undefined ? null : (
            <ParrafoLineas>
              <Texto valor={principal} />
            </ParrafoLineas>
          )}
          <Fichas elementos={sobreMi.enfoque} />
          <ul className="idiomas" aria-label="Idiomas">
            {sobreMi.idiomas.map((idioma) => (
              <li key={idioma.nombre}>
                <strong>{idioma.nombre}</strong> {idioma.nivel}
              </li>
            ))}
          </ul>
        </div>
        <section className="sobre-mi-tiempo" aria-labelledby="sobre-mi-tiempo-titulo">
          <h3 id="sobre-mi-tiempo-titulo" className="subtitulo-suave">
            Cómo llegué hasta aquí
          </h3>
          <LineaTiempo />
        </section>
        <details
          className="leer-mas"
          open={abierto}
          onToggle={(evento) => {
            setAbierto(evento.currentTarget.open);
          }}
        >
          <summary className="otras-resumen">
            <span>Leer más sobre mí</span>
          </summary>
          <div
            className="leer-mas-cuerpo"
            role={dosColumnas ? "region" : undefined}
            aria-label={dosColumnas ? "Más sobre mí" : undefined}
            tabIndex={dosColumnas ? 0 : undefined}
          >
            {[...restoPorQue, ...sobreMi.hoy].map((parrafo) => (
              <p key={parrafo}>
                <Texto valor={parrafo} />
              </p>
            ))}
          </div>
        </details>
      </div>
    </Seccion>
  );
}
