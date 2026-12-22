import { useEffect, useRef, useState } from "react";
import { enlacesPersonales, persona } from "../datos/contenido.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import type { Entrada } from "./PantallaEntrada.tsx";

interface Propiedades {
  entrada: Entrada;
}

export function Portada({ entrada }: Propiedades) {
  const movimientoReducido = useMovimientoReducido();
  const [videoFallo, setVideoFallo] = useState(false);
  const [sonido, setSonido] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const conVideo = !movimientoReducido && !videoFallo;
  const sonidoActivo = sonido && conVideo;

  useEffect(() => {
    if (entrada === "pendiente" || !conVideo) return;
    video.current?.play().catch(() => {
      setVideoFallo(true);
    });
    if (entrada !== "con-sonido") return;
    audio.current
      ?.play()
      .then(() => {
        setSonido(true);
      })
      .catch(() => {
        setSonido(false);
      });
  }, [entrada, conVideo]);

  function alternarSonido() {
    const reproductor = audio.current;
    const pelicula = video.current;
    if (reproductor === null || pelicula === null) return;
    if (sonidoActivo) {
      reproductor.pause();
      setSonido(false);
      return;
    }
    pelicula.currentTime = 0;
    reproductor.currentTime = 0;
    setSonido(true);
    Promise.all([pelicula.play(), reproductor.play()]).catch(() => {
      setSonido(false);
    });
  }

  return (
    <section id="inicio" className="portada" aria-labelledby="titulo-portada">
      <div className="escenario">
        {conVideo ? (
          <video
            ref={video}
            className="escenario-medio"
            muted
            playsInline
            preload="auto"
            poster={rutaPublica("imagenes/avatar-inicio.webp")}
            aria-hidden="true"
          >
            <source src={rutaPublica("video/avatar.webm")} type="video/webm" />
            <source
              src={rutaPublica("video/avatar.mp4")}
              type="video/mp4"
              onError={() => {
                setVideoFallo(true);
              }}
            />
          </video>
        ) : (
          <img
            className="escenario-medio"
            src={rutaPublica("imagenes/avatar-final.webp")}
            alt={persona.descripcionAvatar}
            width={1280}
            height={720}
            fetchPriority="high"
          />
        )}
        {conVideo ? (
          <>
            <audio
              ref={audio}
              preload="none"
              src={rutaPublica("audio/ambiente.m4a")}
              onEnded={() => {
                setSonido(false);
              }}
            />
            <button type="button" className="boton-sonido" aria-pressed={sonidoActivo} onClick={alternarSonido}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
                <path fill="currentColor" d="M2 6h3l4-3v10l-4-3H2z" />
                {sonidoActivo ? <path fill="currentColor" d="M11 5h1v6h-1zM13 3h1v10h-1z" /> : <path fill="currentColor" d="M11 6h1v1h1V6h1v1h-1v1h1v1h-1V8h-1v1h-1V8h1V7h-1z" />}
              </svg>
              {sonidoActivo ? "Silenciar" : "Activar sonido"}
            </button>
          </>
        ) : null}
      </div>
      <div className="portada-texto">
        <h1 id="titulo-portada" className="nombre">
          Brayan <span className="salto">Carlos</span>
        </h1>
        <p className="rol">{persona.rol}</p>
        <p className="resumen">{persona.resumen}</p>
        <ul className="acciones">
          <li>
            <a className="boton boton-principal" href="#proyectos">
              Ver proyectos
            </a>
          </li>
          {enlacesPersonales.map((enlace) => (
            <li key={enlace.etiqueta}>
              <EnlaceExterno url={enlace.url} clase="boton">
                {enlace.etiqueta}
              </EnlaceExterno>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
