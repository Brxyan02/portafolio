import { useEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { Captura } from "../datos/contenido.ts";
import { debeIniciarConSonido } from "../proyectos3d/preferenciaSonido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { Icono } from "./Icono.tsx";

interface Propiedades {
  titulo: string;
  capturas: readonly Captura[];
  indice: number;
  alCambiar: (destino: number) => void;
  alCerrar: () => void;
}

export function VisorImagen({ titulo, capturas, indice, alCambiar, alCerrar }: Propiedades) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const actual = capturas.at(indice);

  useEffect(() => {
    const elemento = dialogo.current;
    if (elemento === null || elemento.open) return;
    elemento.showModal();
  }, []);

  function alPulsar(evento: KeyboardEvent<HTMLDialogElement>) {
    if (evento.key === "Tab") {
      const enfocables = [...evento.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled])")];
      const primero = enfocables.at(0);
      const ultimo = enfocables.at(-1);
      if (primero === undefined || ultimo === undefined) return;
      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
      return;
    }
    if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      alCambiar(indice - 1);
    } else if (evento.key === "ArrowRight") {
      evento.preventDefault();
      alCambiar(indice + 1);
    }
  }

  function alHacerClic(evento: MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) alCerrar();
  }

  if (actual === undefined) return null;

  return (
    <dialog ref={dialogo} className="visor-imagen" aria-label={`Captura ampliada de ${titulo}`} onClose={alCerrar} onKeyDown={alPulsar} onClick={alHacerClic}>
      <div className="visor-imagen-contenido">
        {actual.video === undefined ? (
          <img className="visor-imagen-foto" src={rutaPublica(actual.src)} alt={actual.alt} width={actual.ancho} height={actual.alto} />
        ) : (
          <video
            key={actual.video.src}
            className="visor-imagen-foto"
            controls
            playsInline
            muted={!debeIniciarConSonido(actual.video.tieneAudio)}
            preload="none"
            poster={rutaPublica(actual.video.poster)}
            width={actual.video.ancho}
            height={actual.video.alto}
            aria-label={actual.alt}
          >
            {actual.video.srcWebm === undefined ? null : <source src={rutaPublica(actual.video.srcWebm)} type="video/webm" />}
            <source src={rutaPublica(actual.video.src)} type="video/mp4" />
          </video>
        )}
        <p className="visor-imagen-pie">
          <span>{actual.alt}</span>
          <span className="galeria-cuenta">
            {indice + 1} / {capturas.length}
          </span>
        </p>
        <div className="visor-imagen-controles">
          {capturas.length > 1 ? (
            <button
              type="button"
              className="galeria-boton"
              aria-label="Captura anterior"
              onClick={() => {
                alCambiar(indice - 1);
              }}
            >
              ←
            </button>
          ) : null}
          <button type="button" className="galeria-boton" aria-label="Cerrar" onClick={alCerrar}>
            <Icono nombre="cerrar" tamano={20} />
          </button>
          {capturas.length > 1 ? (
            <button
              type="button"
              className="galeria-boton"
              aria-label="Captura siguiente"
              onClick={() => {
                alCambiar(indice + 1);
              }}
            >
              →
            </button>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
