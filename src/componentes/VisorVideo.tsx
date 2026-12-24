import { useEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { VideoProyecto } from "../datos/contenido.ts";
import { debeIniciarConSonido } from "../proyectos3d/preferenciaSonido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Icono } from "./Icono.tsx";

interface Propiedades {
  video: VideoProyecto;
  alCerrar: () => void;
}

export function VisorVideo({ video, alCerrar }: Propiedades) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const reproductor = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (elemento === null || elemento.open) return;
    elemento.showModal();
  }, []);

  function alPulsar(evento: KeyboardEvent<HTMLDialogElement>) {
    if (evento.key !== "Tab") return;
    const enfocables = [...evento.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), video[controls], a[href]")];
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
  }

  function alHacerClic(evento: MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) alCerrar();
  }

  const vertical = video.alto > video.ancho;

  return (
    <dialog ref={dialogo} className="visor-imagen visor-video" aria-label={video.titulo} onClose={alCerrar} onKeyDown={alPulsar} onClick={alHacerClic}>
      <div className="visor-imagen-contenido">
        <video
          ref={reproductor}
          className="visor-video-reproductor"
          data-vertical={vertical}
          controls
          muted={!debeIniciarConSonido(video.tieneAudio)}
          playsInline
          preload="none"
          poster={rutaPublica(video.poster)}
          width={video.ancho}
          height={video.alto}
          src={video.srcWebm === undefined ? rutaPublica(video.src) : undefined}
          aria-label={video.titulo}
        >
          {video.srcWebm === undefined ? null : (
            <>
              <source src={rutaPublica(video.srcWebm)} type="video/webm" />
              <source src={rutaPublica(video.src)} type="video/mp4" />
            </>
          )}
        </video>
        <p className="visor-imagen-pie">
          <span>{video.descripcion}</span>
        </p>
        <div className="visor-imagen-controles">
          {video.enlaceCompleto === undefined ? null : (
            <EnlaceExterno url={video.enlaceCompleto.url} clase="boton">
              {video.enlaceCompleto.etiqueta}
            </EnlaceExterno>
          )}
          <button type="button" className="galeria-boton" aria-label="Cerrar" onClick={alCerrar}>
            <Icono nombre="cerrar" tamano={20} />
          </button>
        </div>
      </div>
    </dialog>
  );
}
