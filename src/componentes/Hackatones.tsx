import type { CSSProperties } from "react";
import { hackatones } from "../datos/contenido.ts";
import type { Hackaton } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { GaleriaCapturas } from "./GaleriaCapturas.tsx";
import { Icono } from "./Icono.tsx";
import { TextoGlitch } from "./TextoGlitch.tsx";
import { Seccion } from "./Seccion.tsx";

function LogroDestacado({ hackaton }: { hackaton: Hackaton }) {
  const { imagen, datos, detalles } = hackaton;
  return (
    <article className="panel logro-tarjeta" aria-labelledby="logro-destacado-titulo">
      {imagen === undefined ? null : (
        <figure className="logro-foto revelar">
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
    <article className="panel logro-secundario-tarjeta revelar" aria-labelledby="logro-secundario-titulo">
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

export function Hackatones() {
  return (
    <Seccion id="hackatones" titulo="Hackatones y logros" terminal="$ hackatones">
      <ul className="logros logros-pila">
        {hackatones.map((hackaton, posicion) => {
        const estilo = { "--i": posicion } as CSSProperties;
          if (hackaton.destacado === true) {
            return (
              <li key={hackaton.nombre} className="logro logro-destacado" style={estilo}>
                <LogroDestacado hackaton={hackaton} />
              </li>
            );
          }
          if (hackaton.secundario === true) {
            return (
              <li key={hackaton.nombre} className="logro logro-destacado" style={estilo}>
                <LogroSecundario hackaton={hackaton} />
              </li>
            );
          }
          return (
            <li key={hackaton.nombre} className="logro" style={estilo}>
              <article className="panel revelar">
                <h3 className="subtitulo">
                  <Icono nombre="trofeo" clase="icono-tarjeta" />
                  {hackaton.nombre}
                </h3>
                <p>{hackaton.descripcion}</p>
              </article>
            </li>
          );
        })}
      </ul>
    </Seccion>
  );
}
