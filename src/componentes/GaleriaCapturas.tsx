import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useContext, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import type { Captura } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { leyendaDe } from "../datos/leyendas.ts";
import { ContextoMedio } from "../proyectos3d/contextoMedio.ts";
import { PantallaCompleta } from "./PantallaCompleta.tsx";
import { VisorImagen } from "./VisorImagen.tsx";

const DESPLAZAMIENTO = 40;

const variantes = {
  entrar: (direccion: number) => ({ x: direccion * DESPLAZAMIENTO, opacity: 0 }),
  centro: { x: 0, opacity: 1 },
  salir: (direccion: number) => ({ x: direccion * -DESPLAZAMIENTO, opacity: 0 }),
};

const variantesReducidas = {
  entrar: { opacity: 0 },
  centro: { opacity: 1 },
  salir: { opacity: 0 },
};

export interface ContextoMarco {
  capturas: readonly Captura[];
  indice: number;
  direccion: number;
  irA: (destino: number) => void;
}

interface Propiedades {
  proyecto: string;
  capturas: readonly Captura[];
  marco?: (contexto: ContextoMarco) => ReactNode;
  barra?: (contexto: ContextoMarco) => ReactNode;
}

export function GaleriaCapturas({ proyecto, capturas, marco, barra }: Propiedades) {
  const medio = useContext(ContextoMedio);
  const [indice, setIndice] = useState(0);
  const [direccion, setDireccion] = useState(1);
  const [ampliada, setAmpliada] = useState(false);
  const [completa, setCompleta] = useState(false);
  const reducido = useReducedMotion() ?? false;
  const total = capturas.length;
  const actual = capturas.at(indice);

  function irA(destino: number) {
    const siguiente = (destino + total) % total;
    if (siguiente === indice) return;
    setDireccion(destino > indice ? 1 : -1);
    setIndice(siguiente);
  }

  function alPulsar(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      irA(indice - 1);
    } else if (evento.key === "ArrowRight") {
      evento.preventDefault();
      irA(indice + 1);
    }
  }

  if (actual === undefined) return null;
  const contexto: ContextoMarco = { capturas, indice, direccion, irA };

  if (marco === undefined && capturas.every((captura) => captura.alto > captura.ancho)) {
    return (
      <div className="galeria galeria-telefonos" role="group" aria-label={`Capturas de ${proyecto}`}>
        <ul className="galeria-fila">
          {capturas.map((captura, posicion) => (
            <li key={captura.src} className="galeria-telefono">
              <button
                type="button"
                className="galeria-telefono-boton"
                aria-label={`Ampliar captura ${String(posicion + 1)} de ${String(total)}`}
                onClick={() => {
                  setIndice(posicion);
                  setAmpliada(true);
                }}
              >
                <img src={rutaPublica(captura.src)} alt={captura.alt} width={captura.ancho} height={captura.alto} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
        {ampliada ? (
          <VisorImagen
            titulo={proyecto}
            capturas={capturas}
            indice={indice}
            alCambiar={irA}
            alCerrar={() => {
              setAmpliada(false);
            }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="galeria" role="group" aria-roledescription="carrusel" aria-label={`Capturas de ${proyecto}`} onKeyDown={alPulsar}>
      <div className={marco === undefined ? "galeria-marco" : "galeria-marco galeria-marco-3d"}>
        {marco === undefined ? (
          <AnimatePresence mode="popLayout" custom={direccion} initial={false}>
            <m.img
              key={actual.src}
              className="galeria-imagen"
              src={rutaPublica(actual.src)}
              alt={actual.alt}
              width={actual.ancho}
              height={actual.alto}
              loading="lazy"
              decoding="async"
              custom={direccion}
              variants={reducido ? variantesReducidas : variantes}
              initial="entrar"
              animate="centro"
              exit="salir"
              transition={{ duration: reducido ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            />
          </AnimatePresence>
        ) : (
          <ContextoMedio value={{ ...medio, detenido: medio.detenido || ampliada || completa }}>{marco(contexto)}</ContextoMedio>
        )}
        <button
          type="button"
          className="galeria-ampliar"
          aria-label={`Ampliar captura ${String(indice + 1)} de ${String(total)}`}
          onClick={() => {
            setAmpliada(true);
          }}
        >
          {marco === undefined ? null : (
            <span className="galeria-ampliar-etiqueta" aria-hidden="true">
              Ampliar
            </span>
          )}
        </button>
        {marco === undefined ? null : (
          <button
            type="button"
            className="galeria-pantalla"
            onClick={() => {
              setCompleta(true);
            }}
          >
            Pantalla completa
          </button>
        )}
      </div>
      {marco === undefined ? null : barra?.(contexto)}
      <p className="galeria-pie" aria-live="polite">
        {marco === undefined ? (
          actual.alt
        ) : (
          <>
            <span className="solo-lectores">{actual.alt}</span>
            <span aria-hidden="true">{leyendaDe(actual.src) ?? actual.alt}</span>
          </>
        )}
      </p>
      {total > 1 ? (
        <div className="galeria-controles">
          {marco === undefined ? (
            <button
              type="button"
              className="galeria-boton"
              aria-label="Captura anterior"
              onClick={() => {
                irA(indice - 1);
              }}
            >
              ←
            </button>
          ) : null}
          <ul className="galeria-miniaturas">
            {capturas.map((captura, posicion) => (
              <li key={captura.src}>
                <button
                  type="button"
                  className="galeria-miniatura"
                  aria-label={`Ver captura ${String(posicion + 1)} de ${String(total)}`}
                  aria-current={posicion === indice}
                  onClick={() => {
                    irA(posicion);
                  }}
                >
                  <img src={rutaPublica(captura.src)} alt="" width={captura.ancho} height={captura.alto} loading="lazy" decoding="async" />
                  {captura.video === undefined ? null : <span className="galeria-play" data-sonido={captura.video.tieneAudio} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
          {marco === undefined ? (
            <button
              type="button"
              className="galeria-boton"
              aria-label="Captura siguiente"
              onClick={() => {
                irA(indice + 1);
              }}
            >
              →
            </button>
          ) : null}
        </div>
      ) : null}
      {ampliada ? (
        <VisorImagen
          titulo={proyecto}
          capturas={capturas}
          indice={indice}
          alCambiar={irA}
          alCerrar={() => {
            setAmpliada(false);
          }}
        />
      ) : null}
      {completa && marco !== undefined ? (
        <PantallaCompleta
          titulo={proyecto}
          leyenda={leyendaDe(actual.src) ?? actual.alt}
          navegacion={{ capturas, indice, irA }}
          alCerrar={() => {
            setCompleta(false);
          }}
        >
          <ContextoMedio value={{ ...medio, detenido: false, completa: true }}>{marco(contexto)}</ContextoMedio>
        </PantallaCompleta>
      ) : null}
    </div>
  );
}
