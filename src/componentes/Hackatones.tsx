import { useId, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { hackatones } from "../datos/contenido.ts";
import type { Hackaton } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { useConsulta } from "../utilidades/useConsulta.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { GaleriaCapturas } from "./GaleriaCapturas.tsx";
import { Icono } from "./Icono.tsx";
import { TextoGlitch } from "./TextoGlitch.tsx";
import { Seccion } from "./Seccion.tsx";
import "./logros.css";

function LogroDestacado({ hackaton }: { hackaton: Hackaton }) {
  const { imagen, datos, detalles } = hackaton;
  return (
    <article className="panel logro-tarjeta" aria-labelledby="logro-destacado-titulo">
      {imagen === undefined ? null : (
        <figure className="logro-foto">
          <img src={rutaPublica(imagen.src)} alt={imagen.alt} width={imagen.ancho} height={imagen.alto} loading="lazy" decoding="async" />
        </figure>
      )}
      <div className="logro-cuerpo">
        {hackaton.etiqueta === undefined ? null : (
          <p className="sello">
            <Icono nombre="trofeo" tamano={18} />
            <TextoGlitch>{hackaton.etiqueta}</TextoGlitch>
          </p>
        )}
        <h3 id="logro-destacado-titulo" className="subtitulo">
          {hackaton.nombre}
        </h3>
        <p>{hackaton.descripcion}</p>
        {datos === undefined ? null : (
          <ul className="fichas">
            {datos.map((dato) => (
              <li key={dato} className="ficha ficha-acento">
                {dato}
              </li>
            ))}
          </ul>
        )}
        {detalles === undefined ? null : (
          <details className="logro-detalles">
            <summary className="otras-resumen">
              <span>Más sobre ReVerde Amazonía</span>
              <Icono nombre="flechaDerecha" tamano={18} clase="otras-flecha" />
            </summary>
            <dl className="logro-lista">
              {detalles.map((detalle) => (
                <div key={detalle.titulo}>
                  <dt className="etiqueta-bloque">{detalle.titulo}</dt>
                  <dd>{detalle.texto}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </div>
    </article>
  );
}

function LogroSecundario({ hackaton }: { hackaton: Hackaton }) {
  const { roles, enlaces, capturas } = hackaton;
  return (
    <article className="panel logro-secundario-tarjeta" aria-labelledby="logro-secundario-titulo">
      <div className="logro-cuerpo">
        <div className="logro-cabecera">
          <p className="sello sello-suave">
            <Icono nombre="chispa" tamano={18} />
            {hackaton.proyecto}
          </p>
          {hackaton.estado === undefined ? null : <p className="estado">{hackaton.estado}</p>}
        </div>
        <h3 id="logro-secundario-titulo" className="subtitulo">
          {hackaton.nombre}
        </h3>
        <p>{hackaton.descripcion}</p>
        {hackaton.rol === undefined ? null : <p className="rol-logro">{hackaton.rol}</p>}
        {roles === undefined ? null : (
          <ul className="fichas">
            {roles.map((rol) => (
              <li key={rol} className="ficha ficha-acento">
                {rol}
              </li>
            ))}
          </ul>
        )}
        {enlaces === undefined ? null : (
          <ul className="acciones acciones-proyecto">
            {enlaces.map((enlace, indice) => (
              <li key={enlace.url}>
                <EnlaceExterno url={enlace.url} clase={indice === 0 ? "boton boton-principal" : "boton"}>
                  {enlace.etiqueta}
                </EnlaceExterno>
              </li>
            ))}
            {hackaton.proyectoRelacionado === undefined ? null : (
              <li>
                <a className="boton" href={`#proyecto-${hackaton.proyectoRelacionado}`}>
                  Ver el proyecto completo
                </a>
              </li>
            )}
          </ul>
        )}
        {hackaton.nota === undefined ? null : <p className="nota-proyecto">{hackaton.nota}</p>}
      </div>
      {capturas === undefined ? null : (
        <div className="logro-galeria">
          <GaleriaCapturas proyecto={hackaton.proyecto ?? hackaton.nombre} capturas={capturas} />
        </div>
      )}
    </article>
  );
}

function tipoDeLogro(hackaton: Hackaton): string {
  if (hackaton.destacado === true) return "logro logro-destacado";
  if (hackaton.secundario === true) return "logro logro-destacado";
  return "logro";
}

function ContenidoLogro({ hackaton }: { hackaton: Hackaton }) {
  if (hackaton.destacado === true) return <LogroDestacado hackaton={hackaton} />;
  if (hackaton.secundario === true) return <LogroSecundario hackaton={hackaton} />;
  return (
    <article className="panel logro-simple">
      <h3 className="subtitulo">
        <Icono nombre="trofeo" clase="icono-tarjeta" />
        {hackaton.nombre}
      </h3>
      <p>{hackaton.descripcion}</p>
    </article>
  );
}

export function Hackatones() {
  const [activo, setActivo] = useState(0);
  const carrusel = useConsulta("(min-width: 1000px)");
  const identificador = useId();
  const total = hackatones.length;

  function ir(destino: number) {
    setActivo(((destino % total) + total) % total);
  }

  function alPulsar(evento: KeyboardEvent<HTMLDivElement>) {
    if (!carrusel || evento.defaultPrevented || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    if (evento.key === "ArrowRight") ir(activo + 1);
    else if (evento.key === "ArrowLeft") ir(activo - 1);
    else if (evento.key === "Home") ir(0);
    else if (evento.key === "End") ir(total - 1);
    else return;
    evento.preventDefault();
  }

  return (
    <Seccion id="hackatones" titulo="Hackatones y logros" terminal="$ hackatones">
      <div
        className="logros-carrusel"
        data-carrusel={carrusel}
        role={carrusel ? "group" : undefined}
        aria-roledescription={carrusel ? "carrusel" : undefined}
        aria-label={carrusel ? "Hackatones y logros" : undefined}
        onKeyDown={alPulsar}
      >
        <div className="logros-vista">
          <ul className="logros" style={{ "--activa": activo } as CSSProperties}>
            {hackatones.map((hackaton, posicion) => {
              const esActivo = !carrusel || posicion === activo;
              return (
                <li
                  key={hackaton.nombre}
                  id={`${identificador}-${String(posicion)}`}
                  className={tipoDeLogro(hackaton)}
                  data-activo={esActivo}
                  onClick={() => {
                    if (carrusel && !esActivo) ir(posicion);
                  }}
                >
                  <div className="logro-contenido" inert={!esActivo}>
                    <ContenidoLogro hackaton={hackaton} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        {carrusel ? (
          <div className="logros-controles">
            <button
              type="button"
              className="logros-flecha"
              aria-label="Logro anterior"
              onClick={() => {
                ir(activo - 1);
              }}
            >
              ←
            </button>
            <ul className="logros-puntos">
              {hackatones.map((hackaton, posicion) => (
                <li key={hackaton.nombre}>
                  <button
                    type="button"
                    className="logros-punto"
                    aria-label={`Ver ${hackaton.nombre}`}
                    aria-current={posicion === activo}
                    onClick={() => {
                      ir(posicion);
                    }}
                  />
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="logros-flecha"
              aria-label="Logro siguiente"
              onClick={() => {
                ir(activo + 1);
              }}
            >
              →
            </button>
            <p className="logros-cuenta" aria-live="polite">
              {activo + 1} / {total}
            </p>
          </div>
        ) : null}
      </div>
    </Seccion>
  );
}
