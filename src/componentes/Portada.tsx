import { useEffect, useRef, useState } from "react";
import { enlacesPersonales, persona } from "../datos/contenido.ts";
import { apellidos, nombres } from "../utilidades/nombrePartes.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { Icono } from "./Icono.tsx";
import { Consola } from "./Consola.tsx";
import type { Entrada } from "./PantallaEntrada.tsx";

interface Propiedades {
  entrada: Entrada;
  alIr: (id: string) => void;
  alAbrirTerminal: () => void;
}

export function Portada({ entrada, alIr, alAbrirTerminal }: Propiedades) {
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
    <section id="inicio" tabIndex={-1} className="portada" aria-labelledby="titulo-portada">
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
            width={1920}
            height={1080}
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
              <Icono nombre={sonidoActivo ? "volumen" : "silencio"} tamano={20} />
              {sonidoActivo ? "Silenciar" : "Activar sonido"}
            </button>
          </>
        ) : null}
      </div>
      <div className="portada-texto">
        <h1 id="titulo-portada" className="nombre">
          <span className="nombre-pila">{nombres}</span> <span className="salto">{apellidos}</span>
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
              <EnlaceExterno url={enlace.url} marca={enlace.etiqueta} clase="boton boton-icono">
                {enlace.etiqueta}
              </EnlaceExterno>
            </li>
          ))}
        </ul>
      </div>
      <div className="portada-consola">
        <Consola modo="compacta" entrada={entrada} alIr={alIr} alAbrirCompleta={alAbrirTerminal} />
      </div>
    </section>
  );
}
