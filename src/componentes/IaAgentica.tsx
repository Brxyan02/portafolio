import { Suspense, lazy, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { bloquesIa, flujoIa, herramientasIa } from "../datos/contenido.ts";
import { conceptosIa, descripcionEscenaIa } from "../datos/resumenIa.ts";
import { resaltadoDe } from "../utilidades/escenaIa.ts";
import { indiceTrasTecla } from "../utilidades/exploradorProyectos.ts";
import { useAlEntrar } from "../utilidades/useAlEntrar.ts";
import { FichaTecnologia } from "./IconoTecnologia.tsx";
import { Texto } from "./Texto.tsx";
import { Seccion } from "./Seccion.tsx";
import "./ia.css";

const EscenaIa = lazy(() => import("./EscenaIa.tsx"));

function CintaFlujo() {
  const cinta = useRef<HTMLElement>(null);
  useAlEntrar(cinta, () => {
    if (cinta.current !== null) cinta.current.dataset.activa = "true";
  });
  return (
    <figure ref={cinta} className="cinta-ia">
      <figcaption className="etiqueta-bloque">Mi flujo de trabajo</figcaption>
      <ol className="cinta-ia-pasos">
        {flujoIa.map((paso, indice) => (
          <li key={paso.titulo} className="cinta-ia-paso" style={{ "--paso": indice } as CSSProperties}>
            <span className="cinta-ia-numero" aria-hidden="true">
              {String(indice + 1).padStart(2, "0")}
            </span>
            <span className="cinta-ia-titulo">{paso.titulo}</span>
            <span className="cinta-ia-detalle">{paso.detalle}</span>
          </li>
        ))}
      </ol>
      <p className="flujo-retorno">
        <span aria-hidden="true">↺</span> Si algo falla, vuelve al agente con el error y se repite el ciclo.
      </p>
    </figure>
  );
}

export function IaAgentica() {
  const [indice, setIndice] = useState(0);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const resaltado = resaltadoDe(indice);
  const bloque = bloquesIa.at(indice);
  const concepto = conceptosIa.at(indice);

  function alPulsar(evento: KeyboardEvent<HTMLDivElement>) {
    const destino = indiceTrasTecla(evento.key, indice, bloquesIa.length);
    if (destino === null) return;
    evento.preventDefault();
    setIndice(destino);
    pestanas.current.at(destino)?.focus();
  }

  return (
    <Seccion id="ia" titulo="IA agéntica" terminal="> ia-agentica">
      <div className="bloque-ia">
        <div className="ia-disposicion">
          <div>
            <p className="solo-lectores">{descripcionEscenaIa}</p>
            <Suspense fallback={<div className="escena-ia escena-ia-vacia" aria-hidden="true" />}>
              <EscenaIa partes={resaltado.partes} rapido={resaltado.rapido} />
            </Suspense>
          </div>
          <div className="ia-columna">
            <div className="ia-pestanas" role="tablist" aria-label="Cómo trabajo con IA agéntica" aria-orientation="vertical" onKeyDown={alPulsar}>
              {bloquesIa.map((item, posicion) => {
                const seleccionado = posicion === indice;
                return (
                  <button
                    key={item.titulo}
                    ref={(nodo) => {
                      pestanas.current[posicion] = nodo;
                    }}
                    id={`pestana-ia-${String(posicion)}`}
                    type="button"
                    role="tab"
                    className="ia-pestana"
                    aria-selected={seleccionado}
                    aria-controls="panel-ia"
                    tabIndex={seleccionado ? 0 : -1}
                    onClick={() => {
                      setIndice(posicion);
                    }}
                  >
                    <span className="ia-pestana-titulo">{item.titulo}</span>
                    <span className="ia-pestana-frase">{conceptosIa.at(posicion)?.frase}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {bloque === undefined || concepto === undefined ? null : (
          <div className="ia-panel" role="tabpanel" id="panel-ia" aria-labelledby={`pestana-ia-${String(indice)}`} tabIndex={-1}>
            <h3 className="subtitulo">{bloque.titulo}</h3>
            <p key={indice} className="ia-panel-resumen">
              <Texto valor={concepto.resumen} />
            </p>
            <details key={`detalle-${String(indice)}`} className="ia-leer-mas">
              <summary>Leer más</summary>
              <div className="ia-leer-mas-cuerpo">
                {bloque.parrafos.map((parrafo) => (
                  <p key={parrafo}>
                    <Texto valor={parrafo} />
                  </p>
                ))}
              </div>
            </details>
          </div>
        )}
        <CintaFlujo />
        <ul className="fichas">
          {herramientasIa.map((herramienta) => (
            <FichaTecnologia key={herramienta} nombre={herramienta} acento />
          ))}
        </ul>
      </div>
    </Seccion>
  );
}
