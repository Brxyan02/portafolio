import { m, useInView, useScroll } from "motion/react";
import { useRef, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import { experiencias, habilidadBlanda, otrasExperiencias } from "../datos/contenido.ts";
import type { Experiencia as DatosExperiencia } from "../datos/contenido.ts";
import { resumenExperiencia } from "../datos/resumenExperiencia.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { Icono } from "./Icono.tsx";
import type { NombreIcono } from "./Icono.tsx";
import { Fichas } from "./secciones.tsx";
import { Seccion } from "./Seccion.tsx";
import "./experiencia.css";

const iconosOtras: readonly NombreIcono[] = ["carpeta", "birrete", "capas", "grafica", "equipo"];

function idPestana(orden: number): string {
  return `experiencia-pestana-${String(orden)}`;
}

function idPanel(orden: number): string {
  return `experiencia-panel-${String(orden)}`;
}

function TrazoProgresivo({ recorrido }: { recorrido: RefObject<HTMLDivElement | null> }) {
  const { scrollYProgress } = useScroll({ target: recorrido, offset: ["start 0.85", "end 0.7"] });
  return <m.span className="experiencia-trazo" aria-hidden="true" style={{ scaleY: scrollYProgress }} />;
}

function PuestoPrincipal({ experiencia, orden }: { experiencia: DatosExperiencia; orden: number }) {
  const entrada = useRef<HTMLLIElement>(null);
  const visto = useInView(entrada, { once: true });
  const resumen = resumenExperiencia.get(experiencia.lugar);
  const titulo = `experiencia-puesto-${String(orden)}`;
  const enCurso = experiencia.periodo.endsWith(" – actualidad");
  const periodo = experiencia.periodo.replace(/ – actualidad$/u, "");

  return (
    <li className="experiencia-hito" ref={entrada} data-visto={visto}>
      <span className="experiencia-nodo" aria-hidden="true">
        <Icono nombre="maletin" tamano={18} />
      </span>
      <article className="experiencia-tarjeta" aria-labelledby={titulo}>
        <header className="experiencia-cabecera">
          <h3 className="experiencia-puesto" id={titulo}>{experiencia.puesto}</h3>
          <div className="experiencia-contexto">
            <p className="experiencia-etiqueta">
              <strong>{experiencia.lugar}</strong>
              <span>· {periodo}{enCurso ? " · en curso" : ""}</span>
              {enCurso ? <span className="experiencia-vigente" aria-hidden="true" /> : null}
            </p>
            <p className="experiencia-ubicacion">
              <Icono nombre="ubicacion" tamano={15} />
              {experiencia.ubicacion}
            </p>
          </div>
        </header>
        {resumen === undefined ? null : (
          <>
            <ul className="experiencia-entregables" aria-label="Entregables">
              {resumen.entregables.map(({ texto, icono }) => (
                <li key={texto}><Icono nombre={icono} tamano={17} />{texto}</li>
              ))}
            </ul>
            <ul className="experiencia-destacados" aria-label="Logros clave">
              {resumen.logros.map(({ texto, icono }) => (
                <li key={texto}><Icono nombre={icono} tamano={19} />{texto}</li>
              ))}
            </ul>
          </>
        )}
        <div className="experiencia-tecnologias">
          <Fichas elementos={experiencia.tecnologias} />
        </div>
        <details className="experiencia-detalle">
          <summary>
            <span>Ver todos los logros</span>
            <Icono nombre="flechaDerecha" tamano={16} />
          </summary>
          <ul className="lista-logros experiencia-lista-completa">
            {experiencia.logros.map((logro) => <li key={logro}>{logro}</li>)}
          </ul>
        </details>
      </article>
    </li>
  );
}

function OtrasExperiencias() {
  const [seleccion, elegir] = useState(0);
  const entrada = useRef<HTMLLIElement>(null);
  const visto = useInView(entrada, { once: true });

  function navegar(evento: KeyboardEvent<HTMLDivElement>) {
    const cantidad = otrasExperiencias.length;
    const siguiente = evento.key === "ArrowRight" ? (seleccion + 1) % cantidad
      : evento.key === "ArrowLeft" ? (seleccion + cantidad - 1) % cantidad
        : evento.key === "Home" ? 0
          : evento.key === "End" ? cantidad - 1
            : undefined;

    if (siguiente === undefined || evento.altKey || evento.ctrlKey || evento.metaKey) return;
    evento.preventDefault();
    elegir(siguiente);
    evento.currentTarget.querySelector<HTMLButtonElement>(`#${idPestana(siguiente)}`)?.focus();
  }

  return (
    <li className="experiencia-hito experiencia-hito-menor" ref={entrada} data-visto={visto}>
      <span className="experiencia-nodo experiencia-nodo-menor" aria-hidden="true">
        <Icono nombre="maletin" tamano={13} />
      </span>
      <h3 className="experiencia-otras-titulo" id="experiencia-otras-titulo">Otras experiencias</h3>
      <div className="experiencia-pestanas" role="tablist" aria-labelledby="experiencia-otras-titulo" onKeyDown={navegar}>
        {otrasExperiencias.map((otra, orden) => (
          <button
            key={otra.lugar}
            className="experiencia-pestana"
            id={idPestana(orden)}
            type="button"
            role="tab"
            aria-selected={orden === seleccion}
            aria-controls={idPanel(orden)}
            tabIndex={orden === seleccion ? 0 : -1}
            onClick={() => { elegir(orden); }}
          >
            <span className="experiencia-pestana-icono">
              <Icono nombre={iconosOtras.at(orden) ?? "maletin"} tamano={15} />
            </span>
            <strong>{otra.puesto}</strong>
            <span className="experiencia-pestana-meta">{otra.lugar} · {otra.periodo}</span>
          </button>
        ))}
      </div>
      <div className="experiencia-paneles">
        {otrasExperiencias.map((otra, orden) => (
          <div
            key={otra.lugar}
            className="experiencia-panel"
            id={idPanel(orden)}
            role="tabpanel"
            aria-labelledby={idPestana(orden)}
            aria-hidden={orden !== seleccion}
            tabIndex={orden === seleccion ? 0 : -1}
          >
            <p>{otra.detalle}</p>
          </div>
        ))}
      </div>
    </li>
  );
}

export function Experiencia() {
  const reducido = useMovimientoReducido();
  const recorrido = useRef<HTMLDivElement>(null);

  return (
    <Seccion id="experiencia" titulo="Experiencia" terminal="$ experiencia">
      <div className="experiencia-recorrido" ref={recorrido}>
        {reducido
          ? <span className="experiencia-trazo" aria-hidden="true" />
          : <TrazoProgresivo recorrido={recorrido} />}
        <ol className="experiencia-hitos" role="list">
          {experiencias.map((experiencia, orden) => (
            <PuestoPrincipal key={experiencia.lugar} experiencia={experiencia} orden={orden} />
          ))}
          <OtrasExperiencias />
        </ol>
      </div>
      <blockquote className="experiencia-cita">
        <Icono nombre="birrete" tamano={20} />
        <p>{habilidadBlanda.titulo}</p>
      </blockquote>
    </Seccion>
  );
}
