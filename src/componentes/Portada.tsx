import { useEffect, useEffectEvent, useRef, useState } from "react";
import { enlacesPersonales, persona } from "../datos/contenido.ts";
import { apellidos, nombres } from "../utilidades/nombrePartes.ts";
import { rutaPublica } from "../utilidades/rutas.ts";
import { fijarActivado, leerActivado, marcarListoParaMusica } from "../utilidades/sonido.ts";
import { useMovimientoReducido } from "../utilidades/useMovimientoReducido.ts";
import { useSonidoActivado } from "../utilidades/useSonidoActivado.ts";
import { EnlaceExterno } from "./EnlaceExterno.tsx";
import { ControlSonido } from "./ControlSonido.tsx";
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
  const activado = useSonidoActivado();
  const [bloqueado, setBloqueado] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const videoTerminado = useRef(false);
  const ambienteTerminado = useRef(false);
  const conVideo = !movimientoReducido && !videoFallo;
  const sonidoActivo = activado && !bloqueado;

  function revisarMusica() {
    if (videoTerminado.current && ambienteTerminado.current) marcarListoParaMusica(true);
  }

  function reproducirAmbiente() {
    const reproductor = audio.current;
    if (reproductor === null) return;
    reproductor.play().catch((fallo: unknown) => {
      if (fallo instanceof DOMException && fallo.name === "NotAllowedError") setBloqueado(true);
      ambienteTerminado.current = true;
      revisarMusica();
    });
  }

  const iniciarReproduccion = useEffectEvent(() => {
    video.current?.play().catch(() => {
      setVideoFallo(true);
      marcarListoParaMusica(true);
    });
    if (leerActivado()) {
      reproducirAmbiente();
    } else {
      ambienteTerminado.current = true;
      revisarMusica();
    }
  });

  useEffect(() => {
    if (entrada === "pendiente" || !conVideo) return;
    iniciarReproduccion();
  }, [entrada, conVideo]);

  function alternarSonido() {
    const reproductor = audio.current;
    const pelicula = video.current;
    if (reproductor === null || pelicula === null) {
      fijarActivado(!sonidoActivo);
      return;
    }
    if (sonidoActivo) {
      reproductor.pause();
      fijarActivado(false);
      return;
    }
    const todoTerminado = videoTerminado.current && ambienteTerminado.current && !bloqueado;
    fijarActivado(true);
    setBloqueado(false);
    if (todoTerminado) return;
    videoTerminado.current = false;
    ambienteTerminado.current = false;
    marcarListoParaMusica(false);
    pelicula.currentTime = 0;
    reproductor.currentTime = 0;
    pelicula.play().catch(() => {
      setVideoFallo(true);
      marcarListoParaMusica(true);
    });
    reproducirAmbiente();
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
            onEnded={() => {
              videoTerminado.current = true;
              revisarMusica();
            }}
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
                ambienteTerminado.current = true;
                revisarMusica();
              }}
            />
          </>
        ) : null}
        <ControlSonido sonidoActivo={sonidoActivo} alAlternar={alternarSonido} />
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
