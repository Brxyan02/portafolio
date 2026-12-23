import { m, useReducedMotion } from "motion/react";
import { Suspense, lazy, useRef } from "react";
import type { PointerEvent } from "react";
import { enlacesDeProyecto, etiquetasEstado, masProyectos, proyectos } from "../datos/contenido.ts";
import type { Proyecto } from "../datos/contenido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { GaleriaCapturas } from "./GaleriaCapturas.tsx";
import { Fichas } from "./secciones.tsx";
import { Seccion } from "./Seccion.tsx";

const Ilustracion = lazy(() => import("./Ilustraciones.tsx").then((modulo) => ({ default: modulo.Ilustracion })));

const INCLINACION_MAXIMA = 3;

function Medio({ proyecto }: { proyecto: Proyecto }) {
  return (
    <div className={proyecto.capturas.length > 0 ? "medio-proyecto medio-proyecto-capturas" : "medio-proyecto"}>
      {proyecto.capturas.length > 0 ? (
        <GaleriaCapturas proyecto={proyecto.nombre} capturas={proyecto.capturas} />
      ) : proyecto.ilustracion === undefined ? null : (
        <Suspense fallback={null}>
          <Ilustracion id={proyecto.ilustracion} />
        </Suspense>
      )}
    </div>
  );
}

interface PropiedadesTarjeta {
  proyecto: Proyecto;
  posicion: number;
}

function TarjetaProyecto({ proyecto, posicion }: PropiedadesTarjeta) {
  const reducido = useReducedMotion() ?? false;
  const tarjeta = useRef<HTMLElement>(null);
  const enlaces = enlacesDeProyecto(proyecto);
  const destacado = posicion === 0;

  function inclinar(evento: PointerEvent<HTMLElement>) {
    const elemento = tarjeta.current;
    if (reducido || elemento === null || evento.pointerType !== "mouse") return;
    const caja = elemento.getBoundingClientRect();
    const x = (evento.clientX - caja.left) / caja.width - 0.5;
    const y = (evento.clientY - caja.top) / caja.height - 0.5;
    elemento.style.setProperty("--ry", `${(x * INCLINACION_MAXIMA * 2).toFixed(2)}deg`);
    elemento.style.setProperty("--rx", `${(-y * INCLINACION_MAXIMA * 2).toFixed(2)}deg`);
    elemento.dataset.inclinada = "true";
  }

  function enderezar() {
    const elemento = tarjeta.current;
    if (elemento === null) return;
    elemento.style.removeProperty("--rx");
    elemento.style.removeProperty("--ry");
    delete elemento.dataset.inclinada;
  }

  return (
    <m.li
      className={destacado ? "proyecto proyecto-destacado" : "proyecto"}
      initial={reducido ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: reducido ? 0 : (posicion % 2) * 0.1 }}
    >
      <article ref={tarjeta} className="panel tarjeta-proyecto" aria-labelledby={`proyecto-${proyecto.id}`} onPointerMove={inclinar} onPointerLeave={enderezar}>
        <Medio proyecto={proyecto} />
        <div className="cuerpo-proyecto">
          <header className="cabecera-proyecto">
            <h3 id={`proyecto-${proyecto.id}`} className="subtitulo">
              {proyecto.nombre}
            </h3>
            <p className="estado" data-estado={proyecto.estado}>
              <span className="estado-punto" aria-hidden="true" />
              {proyecto.detalleEstado ?? etiquetasEstado[proyecto.estado]}
            </p>
          </header>
          <p className="eslogan">{proyecto.eslogan}</p>
          <div>
            <h4 className="etiqueta-bloque">Problema que resuelve</h4>
            <p>{proyecto.problema}</p>
          </div>
          <div>
            <h4 className="etiqueta-bloque">Qué hace</h4>
            <ul className="lista-logros">
              {proyecto.queHace.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
          </div>
          {proyecto.rol === undefined ? null : (
            <p>
              <strong className="texto-fuerte">Mi rol:</strong> {proyecto.rol}
            </p>
          )}
          {proyecto.tecnologias.length > 0 ? <Fichas elementos={proyecto.tecnologias} /> : null}
          {enlaces.length > 0 ? (
            <ul className="acciones acciones-proyecto">
              {enlaces.map((enlace, indice) => (
                <li key={enlace.url}>
                  <EnlaceExterno url={enlace.url} clase={indice === 0 && proyecto.demo !== undefined ? "boton boton-principal" : "boton"}>
                    {enlace.etiqueta}
                  </EnlaceExterno>
                </li>
              ))}
            </ul>
          ) : null}
          {proyecto.notaDemo === undefined ? null : <p className="nota-proyecto">{proyecto.notaDemo}</p>}
          {proyecto.nota === undefined ? null : <p className="nota-proyecto">{proyecto.nota}</p>}
        </div>
      </article>
    </m.li>
  );
}

export function Proyectos() {
  return (
    <Seccion id="proyectos" titulo="Proyectos" terminal="~/proyectos">
      <ul className="proyectos">
        {proyectos.map((proyecto, posicion) => (
          <TarjetaProyecto key={proyecto.id} proyecto={proyecto} posicion={posicion} />
        ))}
      </ul>
      <p className="mas-proyectos">
        <EnlaceExterno url={masProyectos.url} marca="GitHub" clase="enlace-subrayado">
          {masProyectos.etiqueta}
        </EnlaceExterno>
      </p>
    </Seccion>
  );
}
